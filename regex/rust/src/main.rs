use regex::Regex;
use regex_automata::nfa::thompson::pikevm::PikeVM;
use std::{error::Error, time::Instant};

fn run(mode: &str, inputs: (&str, &str), mut matches: impl FnMut(&str) -> bool) {
    let (hit, miss) = inputs;
    assert!(matches(hit) && !matches(miss));
    if mode == "verify" {
        println!("ok");
        return;
    }
    assert_eq!(mode, "measure");
    let mut pairs = |n| {
        let mut count = 0;
        for _ in 0..n {
            count += usize::from(matches(hit));
            count += usize::from(matches(miss));
        }
        count
    };
    assert_eq!(pairs(1000), 1000);
    let start = Instant::now();
    let count = pairs(100000);
    let elapsed = start.elapsed().as_millis();
    assert_eq!(count, 100000);
    println!("{elapsed}");
}

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<_> = std::env::args().collect();
    let [_, engine, mode, pat, hit, miss] = args.as_slice() else {
        return Err("expected engine, mode, pattern, hit and miss".into());
    };
    match engine.as_str() {
        "rust" => {
            let re = Regex::new(pat)?;
            run(mode, (hit, miss), |s| re.is_match(s));
        }
        "pike" => {
            let re = PikeVM::new(pat)?;
            let mut cache = re.create_cache();
            run(mode, (hit, miss), |s| re.is_match(&mut cache, s));
        }
        _ => return Err("unknown engine".into()),
    }
    Ok(())
}
