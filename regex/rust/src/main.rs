use regex::Regex;
use regex_automata::nfa::thompson::pikevm::PikeVM;
use std::{error::Error, time::Instant};

fn run(args: &[String], mut check: impl FnMut(&str, &str) -> bool) {
    let [_, _, mode, _, hit, miss, op, n, a, b] = args else {
        unreachable!()
    };
    let n: usize = n.parse().unwrap();
    assert!(n >= 100);
    let factor = if op == "boolean" { 1 } else { 2 };
    assert!(check(hit, a));
    assert_eq!(check(miss, b), factor == 2);
    if mode == "verify" {
        println!("ok");
        return;
    }
    let mut pairs = |k| {
        let mut count = 0;
        for _ in 0..k {
            count += usize::from(check(hit, a));
            count += usize::from(check(miss, b));
        }
        count
    };
    assert_eq!(mode, "measure");
    assert_eq!(pairs(n / 100), factor * (n / 100));
    let start = Instant::now();
    let count = pairs(n);
    let elapsed = start.elapsed().as_millis();
    assert_eq!(count, factor * n);
    println!("{elapsed}");
}

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<_> = std::env::args().collect();
    let [_, engine, _, pat, _, _, op, _, _, _] = args.as_slice() else {
        return Err("invalid arguments".into());
    };
    match engine.as_str() {
        "rust" => {
            let re = Regex::new(pat)?;
            match op.as_str() {
                "boolean" => run(&args, |s, _| re.is_match(s)),
                "captures" => run(&args, |s, w| match re.captures(s) {
                    None => w.is_empty(),
                    Some(c) => [&c[1], &c[2], &c[3]].join("|") == w,
                }),
                "findAll" => run(&args, |s, w| {
                    re.find_iter(s)
                        .map(|m| m.as_str())
                        .collect::<Vec<_>>()
                        .join("|")
                        == w
                }),
                "replaceAll" => run(&args, |s, w| re.replace_all(s, regex::NoExpand("#")) == w),
                _ => return Err("unknown operation".into()),
            }
        }
        "pike" => {
            let re = PikeVM::new(pat)?;
            let mut cache = re.create_cache();
            match op.as_str() {
                "boolean" => run(&args, |s, _| re.is_match(&mut cache, s)),
                "captures" => {
                    let mut c = re.create_captures();
                    run(&args, |s, w| {
                        re.captures(&mut cache, s, &mut c);
                        if !c.is_match() {
                            return w.is_empty();
                        }
                        [1, 2, 3].map(|i| &s[c.get_group(i).unwrap()]).join("|") == w
                    });
                }
                "findAll" => run(&args, |s, w| {
                    re.find_iter(&mut cache, s)
                        .map(|m| &s[m.range()])
                        .collect::<Vec<_>>()
                        .join("|")
                        == w
                }),
                "replaceAll" => run(&args, |s, w| {
                    let mut result = String::new();
                    let mut end = 0;
                    for m in re.find_iter(&mut cache, s) {
                        result.push_str(&s[end..m.start()]);
                        result.push('#');
                        end = m.end();
                    }
                    result.push_str(&s[end..]);
                    result == w
                }),
                _ => return Err("unknown operation".into()),
            }
        }
        _ => return Err("unknown engine".into()),
    }
    Ok(())
}
