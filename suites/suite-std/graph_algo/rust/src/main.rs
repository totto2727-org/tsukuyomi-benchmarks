use petgraph::algo::{astar, dijkstra, is_cyclic_directed, kosaraju_scc, toposort};
use petgraph::graph::{DiGraph, NodeIndex, UnGraph};
use petgraph::visit::{Bfs, Dfs, EdgeRef};
use petgraph::{EdgeType, Graph};
use std::collections::BTreeMap;
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

#[inline]
fn next_lcg(s: i64) -> i64 {
    (s * 48_271) % 2_147_483_647
}

#[inline]
fn cluster_start(c: usize) -> usize {
    c * 20 + (c * c.saturating_sub(1)) / 2
}

fn set_fingerprint(ids: &[usize]) -> i64 {
    let mut sum_id = 0_i64;
    let mut xor_id = 0_i64;
    let mut sq_id = 0_i64;
    for &id in ids {
        let id1 = (id as i64) + 1;
        sum_id += id1;
        xor_id ^= id1;
        sq_id = (sq_id + ((id1 * id1) % 1_000_000_007)) % MOD;
    }
    ((ids.len() as i64) * 1_000_003 + sum_id * 131 + xor_id * 17 + sq_id) % MOD
}

fn collect_bfs<Ty: EdgeType>(g: &Graph<usize, i64, Ty>, start: NodeIndex) -> Vec<usize> {
    let mut bfs = Bfs::new(g, start);
    let mut out = Vec::new();
    while let Some(nx) = bfs.next(g) {
        out.push(g[nx]);
    }
    out
}

fn collect_dfs<Ty: EdgeType>(g: &Graph<usize, i64, Ty>, start: NodeIndex) -> Vec<usize> {
    let mut dfs = Dfs::new(g, start);
    let mut out = Vec::new();
    while let Some(nx) = dfs.next(g) {
        out.push(g[nx]);
    }
    out
}

fn hash_dijkstra_all<Ty: EdgeType>(
    g: &Graph<usize, i64, Ty>,
    start: NodeIndex,
    nodes: &[NodeIndex],
    limit: usize,
) -> i64 {
    let dists = dijkstra(g, start, None, |e| *e.weight());
    let mut acc = 0_i64;
    for node in &nodes[..limit] {
        let d = dists.get(node).copied().unwrap_or(-1);
        acc = (acc * 131 + (d + 2)) % MOD;
    }
    acc
}

fn bench_dag() -> i64 {
    let mut g = DiGraph::<usize, i64>::with_capacity(800, 2400);
    let mut nodes: Vec<NodeIndex> = (0..800).map(|i| g.add_node(i)).collect();
    let mut s = 1_357_913_i64;
    for u in 0..799_usize {
        let rem = 799 - u;
        let max_off = rem.min(40);
        let target = rem.min(3);
        let mut added = 0_usize;
        while added < target {
            s = next_lcg(s);
            let v = u + 1 + ((s as usize) % max_off);
            if g.find_edge(nodes[u], nodes[v]).is_some() {
                continue;
            }
            s = next_lcg(s);
            g.add_edge(nodes[u], nodes[v], 1 + (s % 31));
            added += 1;
        }
    }
    // Remove n795..n799 using retain_nodes to keep NodeIndex of 0..794 stable.
    g.retain_nodes(|gr, nx| gr[nx] < 795);
    nodes.truncate(795);
    let has_rem = if g.node_indices().any(|nx| g[nx] == 795) {
        1
    } else {
        0
    };
    let has_root = if g.node_indices().any(|nx| g[nx] == 0) {
        1
    } else {
        0
    };
    let nc = g.node_count() as i64;
    let ec = g.edge_count() as i64;
    let n0_deg = g.edges(nodes[0]).count() as i64;
    let bfs_fp = set_fingerprint(&collect_bfs(&g, nodes[0]));
    let dfs_fp = set_fingerprint(&collect_dfs(&g, nodes[0]));
    let (topo_valid, topo_fp) = match toposort(&g, None) {
        Ok(ord) => {
            let ids: Vec<usize> = ord.iter().map(|&nx| g[nx]).collect();
            let mut pos = vec![-1_i64; 795];
            for (idx, &id) in ids.iter().enumerate() {
                pos[id] = idx as i64;
            }
            let valid = if g
                .edge_references()
                .all(|e| pos[g[e.source()]] < pos[g[e.target()]])
                && ord.len() == g.node_count()
            {
                1_i64
            } else {
                0_i64
            };
            (valid, set_fingerprint(&ids))
        }
        Err(_) => (0, -1),
    };
    let cyc = if is_cyclic_directed(&g) { 1_i64 } else { 0_i64 };
    let d_acc = hash_dijkstra_all(&g, nodes[0], &nodes, 795);
    (nc * 1_000_003
        + ec * 131
        + n0_deg * 17
        + has_rem * 7
        + has_root * 3
        + bfs_fp
        + dfs_fp
        + topo_valid * 19
        + topo_fp
        + cyc * 29
        + d_acc)
        % MOD
}

fn bench_cyclic() -> i64 {
    let mut g = DiGraph::<usize, i64>::with_capacity(800, 2800);
    let nodes: Vec<NodeIndex> = (0..800).map(|i| g.add_node(i)).collect();
    let mut s = 2_468_135_i64;
    for c in 0..25_usize {
        let lo = cluster_start(c);
        let sz = 20 + c;
        for j in 0..sz {
            let u = lo + j;
            let v = lo + ((j + 1) % sz);
            s = next_lcg(s);
            g.add_edge(nodes[u], nodes[v], 1 + (s % 50));
        }
        let span = sz - 2;
        for j in 0..sz {
            let u = lo + j;
            s = next_lcg(s);
            let off1 = 2 + ((s as usize) % span);
            let v1 = lo + ((j + off1) % sz);
            s = next_lcg(s);
            g.add_edge(nodes[u], nodes[v1], 1 + (s % 50));
            s = next_lcg(s);
            let off2 = 2 + ((s as usize) % span);
            if off2 != off1 {
                let v2 = lo + ((j + off2) % sz);
                s = next_lcg(s);
                g.add_edge(nodes[u], nodes[v2], 1 + (s % 50));
            }
        }
    }
    for c in 0..24_usize {
        let lo = cluster_start(c);
        let sz1 = 20 + c;
        for _ in 0..6 {
            s = next_lcg(s);
            let u = lo + ((s as usize) % sz1);
            s = next_lcg(s);
            let c2 = c + 1 + ((s as usize) % (24 - c));
            let sz2 = 20 + c2;
            s = next_lcg(s);
            let v = cluster_start(c2) + ((s as usize) % sz2);
            if g.find_edge(nodes[u], nodes[v]).is_some() {
                continue;
            }
            s = next_lcg(s);
            g.add_edge(nodes[u], nodes[v], 1 + (s % 50));
        }
    }
    g.add_edge(nodes[cluster_start(6)], nodes[cluster_start(3)], 17);
    g.add_edge(nodes[cluster_start(18)], nodes[cluster_start(14)], 23);

    let nc = g.node_count() as i64;
    let ec = g.edge_count() as i64;
    let cyc = if is_cyclic_directed(&g) { 1_i64 } else { 0_i64 };
    let topo_err = if toposort(&g, None).is_err() {
        1_i64
    } else {
        0_i64
    };
    let bfs_fp = set_fingerprint(&collect_bfs(&g, nodes[0]));
    let dfs_fp = set_fingerprint(&collect_dfs(&g, nodes[0]));
    let d_all = hash_dijkstra_all(&g, nodes[0], &nodes, 800);
    let mut d_pairs = 0_i64;
    for p in 0..24_usize {
        let src = nodes[cluster_start(p)];
        let dst = nodes[cluster_start((p + 5) % 25)];
        let step_val = match astar(&g, src, |n| n == dst, |e| *e.weight(), |_| 0) {
            Some((dist, path)) => {
                let ends_ok = path.first() == Some(&src) && path.last() == Some(&dst);
                let mut w_sum = 0_i64;
                let mut edges_ok = true;
                for win in path.windows(2) {
                    if let Some(eid) = g.find_edge(win[0], win[1]) {
                        w_sum += g[eid];
                    } else {
                        edges_ok = false;
                        break;
                    }
                }
                let valid = if ends_ok && edges_ok && w_sum == dist {
                    1_i64
                } else {
                    0_i64
                };
                dist * 7 + valid
            }
            None => 1,
        };
        d_pairs = (d_pairs * 131 + step_val) % MOD;
    }
    let comps = kosaraju_scc(&g);
    let mut fps: Vec<i64> = comps
        .iter()
        .map(|comp| {
            let ids: Vec<usize> = comp.iter().map(|&nx| g[nx]).collect();
            set_fingerprint(&ids)
        })
        .collect();
    fps.sort();
    let mut fp_hash = 0_i64;
    for fp in &fps {
        fp_hash = (fp_hash * 131 + fp + 17) % MOD;
    }
    let scc_hash = ((comps.len() as i64) * 1_000_003 + fp_hash) % MOD;
    (nc * 1_000_003
        + ec * 131
        + cyc * 7
        + topo_err * 13
        + bfs_fp
        + dfs_fp
        + d_all
        + d_pairs
        + scc_hash)
        % MOD
}

fn bench_undir() -> i64 {
    let mut g = UnGraph::<usize, i64>::with_capacity(400, 1000);
    let nodes: Vec<NodeIndex> = (0..400).map(|i| g.add_node(i)).collect();
    let mut s = 9_753_123_i64;
    for i in 0..400_usize {
        s = next_lcg(s);
        g.add_edge(nodes[i], nodes[(i + 1) % 400], 1 + (s % 40));
    }
    let mut added = 0_usize;
    while added < 600 {
        s = next_lcg(s);
        let a = (s as usize) % 400;
        s = next_lcg(s);
        let b = (s as usize) % 400;
        if a == b || g.find_edge(nodes[a], nodes[b]).is_some() {
            continue;
        }
        s = next_lcg(s);
        g.add_edge(nodes[a], nodes[b], 1 + (s % 40));
        added += 1;
    }
    let nc = g.node_count() as i64;
    let ec = g.edge_count() as i64;
    let bfs_fp = set_fingerprint(&collect_bfs(&g, nodes[0]));
    let dfs_fp = set_fingerprint(&collect_dfs(&g, nodes[0]));
    let d_all = hash_dijkstra_all(&g, nodes[0], &nodes, 400);
    (nc * 1_000_003 + ec * 131 + bfs_fp + dfs_fp + d_all) % MOD
}

fn str_hash(s: &str) -> i64 {
    let mut acc = 0_i64;
    for b in s.bytes() {
        acc = (acc * 131 + (b as i64)) % MOD;
    }
    acc
}

fn bench_rbtree() -> i64 {
    let mut map = BTreeMap::<i64, i64>::new();
    let mut s = 3_141_592_i64;
    for i in 0..2000_i64 {
        s = next_lcg(s);
        let k = s % 3000;
        let v = (i * 17 + k) % 1_000_003;
        map.insert(k, v);
    }
    let mut hits = 0_i64;
    let mut hit_acc = 0_i64;
    for _ in 0..1000_i64 {
        s = next_lcg(s);
        let k = s % 3500;
        let has = map.contains_key(&k);
        if let Some(&v) = map.get(&k) {
            if has {
                hits += 1;
            }
            hit_acc = (hit_acc * 131 + v + 2) % MOD;
        } else {
            hit_acc = (hit_acc * 131 + 1) % MOD;
        }
    }
    let min1 = map
        .first_key_value()
        .map(|(&k, &v)| k * 17 + v)
        .unwrap_or(0);
    let max1 = map
        .last_key_value()
        .map(|(&k, &v)| k * 17 + v)
        .unwrap_or(0);
    let mut r1_cnt = 0_i64;
    let mut r1_acc = 0_i64;
    for (&k, &v) in map.range(500..=1500) {
        r1_cnt += 1;
        r1_acc = (r1_acc * 131 + k * 7 + v + 1) % MOD;
    }
    let range1 = (r1_cnt * 1_000_003 + r1_acc) % MOD;
    for _ in 0..800_i64 {
        s = next_lcg(s);
        let k = s % 3000;
        map.remove(&k);
    }
    let sz = map.len() as i64;
    let min2 = map
        .first_key_value()
        .map(|(&k, &v)| k * 17 + v)
        .unwrap_or(0);
    let max2 = map
        .last_key_value()
        .map(|(&k, &v)| k * 17 + v)
        .unwrap_or(0);
    let mut r2_cnt = 0_i64;
    let mut r2_acc = 0_i64;
    for (&k, &v) in map.range(1000..=2200) {
        r2_cnt += 1;
        r2_acc = (r2_acc * 131 + k * 7 + v + 1) % MOD;
    }
    let range2 = (r2_cnt * 1_000_003 + r2_acc) % MOD;
    let mut e_acc = 0_i64;
    for (&k, &v) in map.iter() {
        e_acc = (e_acc * 131 + k * 13 + v + 3) % MOD;
    }
    let k_len = map.keys().count() as i64;
    let mut v_sum = 0_i64;
    for &v in map.values() {
        v_sum = (v_sum + v) % MOD;
    }
    let valid = 1_i64;
    (sz * 1_000_003
        + hits * 131
        + hit_acc
        + min1 * 3
        + max1 * 5
        + range1
        + min2 * 7
        + max2 * 11
        + range2
        + e_acc
        + k_len * 19
        + v_sum
        + valid * 29)
        % MOD
}

#[derive(Default)]
struct TrieNode {
    value: Option<i64>,
    children: BTreeMap<u8, TrieNode>,
}

impl TrieNode {
    fn insert(&mut self, key: &[u8], val: i64) {
        let mut cur = self;
        for &b in key {
            cur = cur.children.entry(b).or_default();
        }
        cur.value = Some(val);
    }

    fn find(&self, key: &[u8]) -> Option<&TrieNode> {
        let mut cur = self;
        for &b in key {
            cur = cur.children.get(&b)?;
        }
        Some(cur)
    }

    fn get(&self, key: &[u8]) -> Option<i64> {
        self.find(key).and_then(|n| n.value)
    }

    fn has_prefix(&self, prefix: &[u8]) -> bool {
        self.find(prefix).is_some()
    }

    fn remove(&mut self, key: &[u8]) -> bool {
        if key.is_empty() {
            self.value = None;
        } else if let Some(child) = self.children.get_mut(&key[0]) {
            if child.remove(&key[1..]) {
                self.children.remove(&key[0]);
            }
        }
        self.value.is_none() && self.children.is_empty()
    }

    fn collect(&self, buf: &mut Vec<u8>, limit: Option<usize>, out: &mut Vec<(String, i64)>) {
        if let Some(lim) = limit {
            if out.len() >= lim {
                return;
            }
        }
        if let Some(v) = self.value {
            let s = String::from_utf8(buf.clone()).unwrap();
            out.push((s, v));
        }
        for (&b, child) in &self.children {
            if let Some(lim) = limit {
                if out.len() >= lim {
                    return;
                }
            }
            buf.push(b);
            child.collect(buf, limit, out);
            buf.pop();
        }
    }

    fn autocomplete(&self, prefix: &str, limit: Option<usize>) -> Vec<(String, i64)> {
        if limit == Some(0) {
            return Vec::new();
        }
        let Some(node) = self.find(prefix.as_bytes()) else {
            return Vec::new();
        };
        let mut out = Vec::new();
        let mut buf = prefix.as_bytes().to_vec();
        node.collect(&mut buf, limit, &mut out);
        out
    }

    fn size(&self) -> i64 {
        let mut cnt = if self.value.is_some() { 1 } else { 0 };
        for child in self.children.values() {
            cnt += child.size();
        }
        cnt
    }
}

fn bench_trie() -> i64 {
    let ns = ["api", "app", "auth", "cfg", "db", "net", "svc", "sys"];
    let mids = [
        "alpha", "beta", "cache", "core", "data", "edge", "http", "index", "node", "query",
        "route", "store",
    ];
    let mut trie = TrieNode::default();
    for j in 0..8_usize {
        let k = format!("{}:{}", ns[j], mids[j]);
        trie.insert(k.as_bytes(), (j as i64) * 101 + 5);
    }
    let mut s = 7_654_321_i64;
    let mut keys = Vec::with_capacity(1200);
    for i in 0..1200_i64 {
        s = next_lcg(s);
        let ns_idx = (s % 8) as usize;
        s = next_lcg(s);
        let mid_idx = (s % 12) as usize;
        s = next_lcg(s);
        let c1 = (97 + (s % 8)) as u8 as char;
        s = next_lcg(s);
        let c2 = (97 + (s % 8)) as u8 as char;
        s = next_lcg(s);
        let num = s % 50;
        let k = format!("{}:{}:{}{}{}", ns[ns_idx], mids[mid_idx], c1, c2, num);
        let v = (i * 31 + 7) % 1_000_003;
        trie.insert(k.as_bytes(), v);
        keys.push(k);
    }
    let mut lookup_hits = 0_i64;
    let mut lookup_acc = 0_i64;
    for i in 0..400_usize {
        let k = if i % 2 == 0 {
            keys[i * 3].clone()
        } else {
            format!("zzz:none:{i}")
        };
        let has = trie.get(k.as_bytes()).is_some();
        if let Some(v) = trie.get(k.as_bytes()) {
            if has {
                lookup_hits += 1;
            }
            lookup_acc = (lookup_acc * 131 + v + 2) % MOD;
        } else {
            lookup_acc = (lookup_acc * 131 + 1) % MOD;
        }
    }
    let mut pref_hits = 0_i64;
    for i in 0..200_usize {
        let p = match i % 3 {
            0 => format!("{}:{}", ns[i % 8], mids[i % 12]),
            1 => format!("{}:", ns[i % 8]),
            _ => format!("nope:{i}"),
        };
        if trie.has_prefix(p.as_bytes()) {
            pref_hits += 1;
        }
    }
    let mut ac_cnt = 0_i64;
    let mut ac_acc = 0_i64;
    for p in 0..24_usize {
        let prefix = format!("{}:{}", ns[p % 8], mids[p % 12]);
        for (k, v) in trie.autocomplete(&prefix, None) {
            ac_cnt += 1;
            ac_acc = (ac_acc * 131 + str_hash(&k) + v + 1) % MOD;
        }
    }
    let mut lim_cnt = 0_i64;
    let mut lim_acc = 0_i64;
    for p in 0..24_usize {
        let prefix = if p % 2 == 0 {
            format!("{}:", ns[p % 8])
        } else {
            format!("{}:{}", ns[p % 8], mids[(p * 5) % 12])
        };
        for (k, v) in trie.autocomplete(&prefix, Some(10)) {
            lim_cnt += 1;
            lim_acc = (lim_acc * 131 + str_hash(&k) + v + 1) % MOD;
        }
    }
    let mut kp_cnt = 0_i64;
    let mut kp_acc = 0_i64;
    for p in 0..24_usize {
        let prefix = format!("{}:{}", ns[p % 8], mids[p % 12]);
        for (k, _) in trie.autocomplete(&prefix, None) {
            kp_cnt += 1;
            kp_acc = (kp_acc * 131 + str_hash(&k) + 1) % MOD;
        }
    }
    let sz1 = trie.size();
    for r in 0..300_usize {
        trie.remove(keys[r * 4].as_bytes());
    }
    for j in [0_usize, 2, 4, 6] {
        let k = format!("{}:{}", ns[j], mids[j]);
        trie.remove(k.as_bytes());
    }
    let sz2 = trie.size();
    let mut post_ac_cnt = 0_i64;
    let mut post_ac_acc = 0_i64;
    let mut post_kp_acc = 0_i64;
    let mut post_pref_hits = 0_i64;
    for p in 0..12_usize {
        let prefix = format!("{}:{}", ns[p % 8], mids[p % 12]);
        for (k, v) in trie.autocomplete(&prefix, Some(8)) {
            post_ac_cnt += 1;
            post_ac_acc = (post_ac_acc * 131 + str_hash(&k) + v + 1) % MOD;
        }
        for (k, _) in trie.autocomplete(&prefix, None) {
            post_kp_acc = (post_kp_acc * 131 + str_hash(&k) + 1) % MOD;
        }
        if trie.has_prefix(prefix.as_bytes()) {
            post_pref_hits += 1;
        }
    }
    (sz1 * 1_000_003
        + sz2 * 997
        + lookup_hits * 131
        + lookup_acc
        + pref_hits * 17
        + ac_cnt * 23
        + ac_acc
        + lim_cnt * 29
        + lim_acc
        + kp_cnt * 31
        + kp_acc
        + post_ac_cnt * 37
        + post_ac_acc
        + post_kp_acc
        + post_pref_hits * 41)
        % MOD
}

fn main() {
    let c1 = black_box(bench_dag());
    let c2 = black_box(bench_cyclic());
    let c3 = black_box(bench_undir());
    let c4 = black_box(bench_rbtree());
    let c5 = black_box(bench_trie());
    let total = (c1 + c2 + c3 + c4 + c5) % MOD;
    println!("graph_algo={total}");
}
