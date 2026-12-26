use serde::Deserialize;
use std::env;
use std::fs;
use std::hint::black_box;

#[derive(Deserialize)]
struct Pokemon {
    id: u32,
    name: String,
    types: Vec<String>,
}

fn filter_count(items: &[Pokemon], query: &str, active_type: &str) -> u64 {
    let mut acc = 0_u64;
    for p in items {
        let ty_ok = active_type.is_empty()
            || active_type == "all"
            || p.types.iter().any(|t| t == active_type);
        let q_ok = query.is_empty() || p.name.contains(query) || p.id.to_string().contains(query);
        if ty_ok && q_ok {
            acc += 1;
        }
    }
    acc
}

fn main() {
    let path = env::args()
        .nth(1)
        .unwrap_or_else(|| "suites/suite-ui/pokedex/data/pokedex_151.json".to_string());
    let raw = fs::read_to_string(path).expect("read pokedex json");
    let items: Vec<Pokemon> = serde_json::from_str(&raw).expect("parse pokedex json");
    let queries = ["pika", "char", "bulba", "mew", ""];
    let types = ["fire", "water", "grass", "electric", "all"];
    let mut s_sum = 0_u64;
    let mut t_sum = 0_u64;
    let mut d_sum = 0_u64;
    for i in 0..black_box(200_usize) {
        s_sum += filter_count(&items, queries[i % queries.len()], "all");
        t_sum += filter_count(&items, "", types[i % types.len()]);
        d_sum += ((i % 151) + 1) as u64;
    }
    let checksum = s_sum * 1_000_003 + t_sum * 1009 + d_sum;
    println!("pokedex_checksum={checksum}");
}
