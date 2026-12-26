use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;
const HEADER_SIZE: usize = 96;

fn make_arena() -> Vec<u8> {
    let mut buf = vec![0_u8; HEADER_SIZE];
    buf[0..4].copy_from_slice(b"TKAR");
    buf[4..8].copy_from_slice(&1_u32.to_le_bytes());
    buf[8..12].copy_from_slice(&1_u32.to_le_bytes());
    buf[12..16].copy_from_slice(&42_u32.to_le_bytes());
    buf[16..20].copy_from_slice(&96_u32.to_le_bytes());
    buf[20..24].copy_from_slice(&0_u32.to_le_bytes());
    buf[24..28].copy_from_slice(&96_u32.to_le_bytes());
    buf
}

fn read_u32_le(arena: &[u8], off: usize) -> u32 {
    u32::from_le_bytes([arena[off], arena[off + 1], arena[off + 2], arena[off + 3]])
}

fn arena_valid(arena: &[u8]) -> bool {
    arena.len() >= HEADER_SIZE
        && &arena[0..4] == b"TKAR"
        && read_u32_le(arena, 4) == 1
        && read_u32_le(arena, 16) >= HEADER_SIZE as u32
        && read_u32_le(arena, 16) <= arena.len() as u32
        && read_u32_le(arena, 24) >= read_u32_le(arena, 16)
        && read_u32_le(arena, 24) <= arena.len() as u32
}

fn main() {
    let arena = black_box(make_arena());
    let mut acc = 0_i64;
    for _ in 0..black_box(200_000_usize) {
        let ok = if arena_valid(&arena) { 1_i64 } else { 0_i64 };
        let decls = read_u32_le(&arena, 12) as i64;
        acc = (acc * 131 + ok + decls) % MOD;
    }
    println!("wasm_boundary_arena={acc}");
}
