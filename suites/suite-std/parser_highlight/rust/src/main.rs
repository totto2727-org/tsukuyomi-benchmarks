use pulldown_cmark::{Event, HeadingLevel, Options, Parser, Tag, TagEnd, html};
use std::hint::black_box;
use syntect::easy::HighlightLines;
use syntect::highlighting::ThemeSet;
use syntect::html::highlighted_html_for_string;
use syntect::parsing::SyntaxSet;
use syntect::util::LinesWithEndings;
use winnow::ModalResult;
use winnow::Parser as _;
use winnow::ascii::{digit1, multispace0};
use winnow::combinator::{alt, delimited, opt, preceded, separated};
use winnow::token::{one_of, take_while};

const MOD: i64 = 1_000_000_000_039;

fn mod_norm(x: i64) -> i64 {
    let r = x % MOD;
    if r < 0 { r + MOD } else { r }
}

fn hash_bytes(bs: &[u8], mut acc: i64) -> i64 {
    for &b in bs {
        acc = mod_norm(acc * 131 + i64::from(b));
    }
    acc
}

fn ws<'i>(input: &mut &'i str) -> ModalResult<&'i str> {
    multispace0.parse_next(input)
}

fn parse_ident<'i>(input: &mut &'i str) -> ModalResult<&'i str> {
    let start = *input;
    let first: char = one_of(|c: char| c.is_ascii_alphabetic() || c == '_').parse_next(input)?;
    let _ = first;
    let _: &str = take_while(0.., |c: char| c.is_ascii_alphanumeric() || c == '_').parse_next(input)?;
    let consumed = start.len() - input.len();
    Ok(&start[..consumed])
}

fn parse_int(input: &mut &str) -> ModalResult<i64> {
    let neg = opt('-').parse_next(input)?;
    let digits: &str = digit1.parse_next(input)?;
    let val: i64 = digits.parse().unwrap_or(0);
    Ok(if neg.is_some() { -val } else { val })
}

fn parse_atom(input: &mut &str) -> ModalResult<i64> {
    preceded(
        ws,
        alt((
            delimited('(', parse_expr, preceded(ws, ')')),
            preceded('-', parse_atom).map(|x| -x),
            parse_int,
        )),
    )
    .parse_next(input)
}

fn parse_term(input: &mut &str) -> ModalResult<i64> {
    let mut acc = parse_atom.parse_next(input)?;
    loop {
        let saved = *input;
        let op = preceded(ws, opt(one_of(['*', '/']))).parse_next(input)?;
        match op {
            Some('*') => {
                let rhs = parse_atom.parse_next(input)?;
                acc *= rhs;
            }
            Some('/') => {
                let rhs = parse_atom.parse_next(input)?;
                acc = if rhs == 0 { 0 } else { acc / rhs };
            }
            _ => {
                *input = saved;
                break;
            }
        }
    }
    Ok(acc)
}

fn parse_expr(input: &mut &str) -> ModalResult<i64> {
    let mut acc = parse_term.parse_next(input)?;
    loop {
        let saved = *input;
        let op = preceded(ws, opt(one_of(['+', '-']))).parse_next(input)?;
        match op {
            Some('+') => {
                let rhs = parse_term.parse_next(input)?;
                acc += rhs;
            }
            Some('-') => {
                let rhs = parse_term.parse_next(input)?;
                acc -= rhs;
            }
            _ => {
                *input = saved;
                break;
            }
        }
    }
    Ok(acc)
}

fn parse_assign<'i>(input: &mut &'i str) -> ModalResult<(&'i str, i64)> {
    let name = preceded(ws, parse_ident).parse_next(input)?;
    let _ = preceded(ws, '=').parse_next(input)?;
    let val = parse_expr.parse_next(input)?;
    Ok((name, val))
}

fn parse_stmt_list<'i>(input: &mut &'i str) -> ModalResult<Vec<(&'i str, i64)>> {
    let list: Vec<(&'i str, i64)> = separated(0.., parse_assign, preceded(ws, ';')).parse_next(input)?;
    let _ = ws.parse_next(input)?;
    Ok(list)
}

fn parser_loop(src: &str, n: usize) -> i64 {
    let mut acc = 0_i64;
    for _ in 0..n {
        let delta = match parse_stmt_list.parse(src) {
            Ok(stmts) => {
                let mut h = 0_i64;
                for (name, val) in stmts {
                    let h_name = hash_bytes(name.as_bytes(), 0);
                    h = mod_norm(h * 131 + h_name * 31 + mod_norm(val));
                }
                h
            }
            Err(_) => 0,
        };
        acc = mod_norm(acc * 131 + delta);
    }
    acc
}

fn markdown_loop(doc_src: &str, n: usize) -> i64 {
    let mut opts = Options::empty();
    opts.insert(Options::ENABLE_TABLES);
    opts.insert(Options::ENABLE_STRIKETHROUGH);
    opts.insert(Options::ENABLE_TASKLISTS);
    let mut acc = 0_i64;
    for _ in 0..n {
        let events: Vec<Event<'_>> = Parser::new_ext(doc_src, opts).collect();
        let mut headings = 0_i64;
        let mut codes = 0_i64;
        let mut list_items = 0_i64;
        let mut table_rows = 0_i64;
        for ev in &events {
            match ev {
                Event::Start(Tag::Heading {
                    level: HeadingLevel::H1
                        | HeadingLevel::H2
                        | HeadingLevel::H3
                        | HeadingLevel::H4
                        | HeadingLevel::H5
                        | HeadingLevel::H6,
                    ..
                }) => headings += 1,
                Event::Start(Tag::CodeBlock(_)) => codes += 1,
                Event::Start(Tag::Item) => list_items += 1,
                Event::End(TagEnd::TableHead) | Event::Start(Tag::TableRow) => table_rows += 1,
                _ => {}
            }
        }
        let mut out_html = String::with_capacity(doc_src.len() * 2);
        html::push_html(&mut out_html, events.into_iter());
        let ok1 = i64::from(out_html.contains("<h1>"));
        let ok2 = i64::from(out_html.contains("<table>"));
        let ok3 = i64::from(out_html.contains("<strong>"));
        let ok4 = i64::from(out_html.contains("<code>"));
        let ok5 = i64::from(out_html.contains("<blockquote>"));
        let ok6 = i64::from(out_html.contains("<a href="));
        let checks = ok1 + ok2 * 2 + ok3 * 4 + ok4 * 8 + ok5 * 16 + ok6 * 32;
        let delta = headings * 1_000_003 + codes * 10_007 + list_items * 131 + table_rows * 17 + checks;
        acc = mod_norm(acc * 131 + delta);
    }
    acc
}

fn highlight_one(
    ss: &SyntaxSet,
    theme: &syntect::highlighting::Theme,
    ext: &str,
    src: &str,
    min_spans: usize,
) -> i64 {
    let syntax = ss.find_syntax_by_extension(ext).unwrap();
    let mut h = HighlightLines::new(syntax, theme);
    let mut span_count = 0_usize;
    let mut seg_hash = 0_i64;
    for line in LinesWithEndings::from(src) {
        let ranges = h.highlight_line(line, ss).unwrap();
        span_count += ranges.len();
        for (_style, text) in ranges {
            seg_hash = hash_bytes(text.as_bytes(), seg_hash);
        }
    }
    let ok_count = i64::from(span_count >= min_spans);
    let span_score = mod_norm(ok_count * 1_000_003 + seg_hash);
    let out_html = highlighted_html_for_string(src, ss, syntax, theme).unwrap();
    let has_span = i64::from(out_html.contains("<span"));
    let has_esc = if src.contains('<') {
        i64::from(out_html.contains("&lt;"))
    } else if src.contains('&') {
        i64::from(out_html.contains("&amp;"))
    } else {
        1
    };
    mod_norm(span_score + has_span * 31 + has_esc * 7)
}

fn main() {
    let expr_src = black_box(
        "alpha = 12 + 34 * (5 + 6) - 18 / 3; beta = (40 - 7) * 3 + 9; gamma = 100 - 25 * 2 + 8 / 4; delta = -15 + 42 * 2",
    );
    let s1 = parser_loop(expr_src, 1_000);

    let md_src = black_box(
        "# Release Notes\n\n\
         Read the **bold** summary with `inline_code` and ~~legacy~~ [docs](https://example.com/docs).\n\n\
         > Quoted note with *emphasis*.\n\n\
         ## Highlights\n\n\
         - First item\n\
         - Second item\n\
         - Third item\n\n\
         ```rust\n\
         pub fn add(a: i32, b: i32) -> i32 { a + b }\n\
         ```\n\n\
         | Component | Status | Count |\n\
         | --- | --- | --- |\n\
         | parser | ok | 12 |\n\
         | markdown | ok | 34 |\n\
         | highlight | ok | 56 |\n",
    );
    let s2 = markdown_loop(md_src, 500);

    let ss = SyntaxSet::load_defaults_newlines();
    let ts = ThemeSet::load_defaults();
    let theme = &ts.themes["base16-ocean.dark"];
    let rust_src = black_box(
        "pub fn filter_sum(xs: &[i32]) -> i32 {\n\
         \x20   let mut total = 0;\n\
         \x20   for &x in xs {\n\
         \x20       if x > 0 && x < 100 {\n\
         \x20           total += x * 2;\n\
         \x20       }\n\
         \x20   }\n\
         \x20   total // done\n\
         }\n",
    );
    let js_src = black_box(
        "export function greet(name, items) {\n\
         \x20 const ok = items.length > 0 && name !== '';\n\
         \x20 return ok ? `hello ${name}: ${items.join(',')}` : 'empty';\n\
         }\n",
    );
    let json_src = black_box(
        "{\n\
         \x20 \"service\": \"parser_highlight\",\n\
         \x20 \"version\": 2,\n\
         \x20 \"enabled\": true,\n\
         \x20 \"tags\": [\"ast\", \"html\", \"tokens\"]\n\
         }\n",
    );
    let mut s3 = 0_i64;
    for _ in 0..50_usize {
        let r1 = highlight_one(&ss, theme, "rs", rust_src, 8);
        let r2 = highlight_one(&ss, theme, "js", js_src, 6);
        let r3 = highlight_one(&ss, theme, "json", json_src, 6);
        s3 = mod_norm(s3 * 131 + r1 + r2 * 7 + r3 * 13);
    }

    let total = mod_norm(s1 + s2 + s3);
    println!("parser_highlight={total}");
}
