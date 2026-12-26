use std::sync::{Arc, Mutex};
use std::time::{Instant, UNIX_EPOCH};

use nsh_core::prelude::*;
use nsh_engine::{Clock, EngineConfig, Root};
use nsh_testing::Headless;
use serde::Deserialize;

const DATASET_JSON: &str = include_str!("../../data/pokedex_151.json");
const SEARCH_QUERIES: [&str; 5] = ["pika", "char", "bulba", "mew", ""];
const TYPE_FILTERS: [&str; 5] = ["fire", "water", "grass", "electric", "all"];
const INITIAL_RENDERS: usize = 20;
const OPS_PER_BENCH: usize = 200;

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
struct Pokemon {
    id: u32,
    name: String,
    types: Vec<String>,
    hp: u32,
    attack: u32,
    defense: u32,
    speed: u32,
    height: u32,
    weight: u32,
}

fn filter_pokemon(list: &[Pokemon], query: &str, active_type: &str) -> Vec<Pokemon> {
    let q = query.trim();
    let ty = active_type.trim();
    list.iter()
        .filter(|p| {
            let type_ok = ty.is_empty() || ty == "all" || p.types.iter().any(|t| t == ty);
            let query_ok = q.is_empty()
                || p.name.contains(q)
                || p.id.to_string().contains(q)
                || p.types.iter().any(|t| t.contains(q));
            type_ok && query_ok
        })
        .cloned()
        .collect()
}

static STATE_CMDS: Mutex<Vec<(&'static str, String)>> = Mutex::new(Vec::new());

fn enqueue_cmd(kind: &'static str, val: String) {
    if let Ok(mut guard) = STATE_CMDS.lock() {
        guard.push((kind, val));
    }
}

fn take_cmds() -> Vec<(&'static str, String)> {
    STATE_CMDS
        .lock()
        .map(|mut guard| std::mem::take(&mut *guard))
        .unwrap_or_default()
}

#[component]
pub fn PokedexApp() -> impl IntoElement {
    let list: Arc<Vec<Pokemon>> =
        Arc::new(serde_json::from_str(DATASET_JSON).expect("valid pokedex JSON"));
    let pokemon = signal(list);
    let query = signal(String::new());
    let active_type = signal(String::from("all"));
    let selected_id = signal(25_u32);

    let filtered = computed(move || {
        let all = pokemon.get();
        let q = query.get();
        let ty = active_type.get();
        Arc::new(filter_pokemon(&all, &q, &ty))
    });

    let selected = computed(move || {
        let id = selected_id.get();
        let all = pokemon.get();
        all.iter().find(|p| p.id == id).cloned()
    });

    let apply_cmds = move || {
        let cmds = take_cmds();
        if cmds.is_empty() {
            return;
        }
        batch(move || {
            for (kind, val) in cmds {
                match kind {
                    "search" => query.set(val),
                    "type" => active_type.set(val),
                    "select" => {
                        if let Ok(id) = val.parse::<u32>() {
                            selected_id.set(id);
                        }
                    }
                    _ => {}
                }
            }
        });
    };

    view()
        .flex_1()
        .flex_col()
        .gap_2()
        .p_3()
        .child(
            view()
                .test_id("apply-btn")
                .on_press(move || apply_cmds())
                .child(text("Apply")),
        )
        .child(
            text(move || {
                let count = filtered.get().len();
                let sel_name = selected
                    .get()
                    .map(|p| p.name)
                    .unwrap_or_else(|| String::from("none"));
                format!("COUNT={count}|SEL={sel_name}")
            })
            .test_id("summary-text"),
        )
        .child(
            virtual_list(
                move || filtered.get().len(),
                move |pos: Position| {
                    let row_text = move || {
                        let list = filtered.get();
                        match list.get(pos.index()) {
                            Some(p) => format!(
                                "#{:03} {} [{}] HP:{} ATK:{}",
                                p.id,
                                p.name,
                                p.types.join("/"),
                                p.hp,
                                p.attack
                            ),
                            None => String::new(),
                        }
                    };
                    view().flex_row().child(text(row_text))
                },
            )
            .estimated_item_size(px(32.0))
            .flex_1(),
        )
        .child(
            text(move || match selected.get() {
                Some(p) => format!(
                    "DETAIL #{:03} {} HP={} ATK={} DEF={} SPD={}",
                    p.id, p.name, p.hp, p.attack, p.defense, p.speed
                ),
                None => String::from("DETAIL NONE"),
            })
            .test_id("detail-text"),
        )
}

fn main() {
    let render = || {
        let t_init = Instant::now();
        let clock = Clock::manual(UNIX_EPOCH);
        let mut cfg = EngineConfig::new(Root::of::<PokedexApp>());
        cfg.clock = clock;
        let mut app = Headless::start(cfg).expect("start nsh headless engine");
        app.wait_for("COUNT=151|SEL=pikachu")
            .expect("initial 151 render");
        (app, t_init.elapsed())
    };
    let mut total = std::time::Duration::ZERO;
    for _ in 1..INITIAL_RENDERS {
        let (_app, elapsed) = render();
        total += elapsed;
    }
    let (mut app, elapsed) = render();
    let initial_render_ms = (total + elapsed).as_secs_f64() * 1000.0 / INITIAL_RENDERS as f64;
    println!("initial_render_iters={INITIAL_RENDERS}");
    println!("ops={OPS_PER_BENCH}");
    let parsed_all: Vec<Pokemon> = serde_json::from_str(DATASET_JSON).expect("valid pokedex JSON");
    let mut search_sum: u64 = 0;
    let t_search = Instant::now();
    for i in 0..OPS_PER_BENCH {
        let q = SEARCH_QUERIES[i % SEARCH_QUERIES.len()];
        enqueue_cmd("search", q.to_owned());
        app.press("id:apply-btn").expect("apply search");
    }
    let search_total_ms = t_search.elapsed().as_secs_f64() * 1000.0;
    for i in 0..OPS_PER_BENCH {
        let q = SEARCH_QUERIES[i % SEARCH_QUERIES.len()];
        search_sum += filter_pokemon(&parsed_all, q, "all").len() as u64;
    }

    enqueue_cmd("search", String::new());
    app.press("id:apply-btn").expect("reset search");

    let mut type_sum: u64 = 0;
    let t_type = Instant::now();
    for i in 0..OPS_PER_BENCH {
        let ty = TYPE_FILTERS[i % TYPE_FILTERS.len()];
        enqueue_cmd("type", ty.to_owned());
        app.press("id:apply-btn").expect("apply type");
    }
    let type_total_ms = t_type.elapsed().as_secs_f64() * 1000.0;
    for i in 0..OPS_PER_BENCH {
        let ty = TYPE_FILTERS[i % TYPE_FILTERS.len()];
        type_sum += filter_pokemon(&parsed_all, "", ty).len() as u64;
    }

    enqueue_cmd("type", String::from("all"));
    app.press("id:apply-btn").expect("reset type");

    let mut detail_sum: u64 = 0;
    let t_detail = Instant::now();
    for i in 0..OPS_PER_BENCH {
        let id = ((i % 151) + 1) as u32;
        enqueue_cmd("select", id.to_string());
        app.press("id:apply-btn").expect("apply select");
        detail_sum += u64::from(id);
    }
    let detail_total_ms = t_detail.elapsed().as_secs_f64() * 1000.0;

    let search_ms = search_total_ms / (OPS_PER_BENCH as f64);
    let type_ms = type_total_ms / (OPS_PER_BENCH as f64);
    let detail_ms = detail_total_ms / (OPS_PER_BENCH as f64);
    let checksum = search_sum * 1_000_003 + type_sum * 1009 + detail_sum;

    println!("initial_render_ms={initial_render_ms:.4}");
    println!("search_filter_ms={search_ms:.4}");
    println!("type_filter_ms={type_ms:.4}");
    println!("detail_switch_ms={detail_ms:.4}");
    println!("pokedex_checksum={checksum}");
}
