///|
const ModVal : Int64 = 1_000_000_000_039L

///|
const HeaderSize : Int32 = 96

///|
fn write_u32_le(buf : FixedArray[Byte], off : Int32, val : Int32) -> Unit {
  buf[off] = (val & 0xff).to_byte()
  buf[off + 1] = ((val >> 8) & 0xff).to_byte()
  buf[off + 2] = ((val >> 16) & 0xff).to_byte()
  buf[off + 3] = ((val >> 24) & 0xff).to_byte()
}

///|
fn read_u32_le(buf : FixedArray[Byte], off : Int32) -> Int32 {
  buf[off].to_int() |
  (buf[off + 1].to_int() << 8) |
  (buf[off + 2].to_int() << 16) |
  (buf[off + 3].to_int() << 24)
}

///|
fn make_arena() -> FixedArray[Byte] {
  let buf : FixedArray[Byte] = FixedArray::make(HeaderSize, b'\x00')
  buf[0] = b'T'
  buf[1] = b'K'
  buf[2] = b'A'
  buf[3] = b'R'
  write_u32_le(buf, 4, 1)
  write_u32_le(buf, 8, 1)
  write_u32_le(buf, 12, 42)
  write_u32_le(buf, 16, HeaderSize)
  write_u32_le(buf, 20, 0)
  write_u32_le(buf, 24, HeaderSize)
  buf
}

///|
fn arena_valid(arena : FixedArray[Byte]) -> Bool {
  if arena.length() < HeaderSize {
    return false
  }
  if arena[0] != b'T' ||
    arena[1] != b'K' ||
    arena[2] != b'A' ||
    arena[3] != b'R' {
    return false
  }
  let ver = read_u32_le(arena, 4)
  let off1 = read_u32_le(arena, 16)
  let off2 = read_u32_le(arena, 24)
  ver == 1 &&
  off1 >= HeaderSize &&
  off1 <= arena.length() &&
  off2 >= off1 &&
  off2 <= arena.length()
}

///|
pub fn run_wasm_boundary() -> Int64 {
  let arena = make_arena()
  let mut acc = 0L
  for i = 0; i < 200_000; i = i + 1 {
    let ok = if arena_valid(arena) { 1L } else { 0L }
    let decls = read_u32_le(arena, 12).to_int64()
    acc = (acc * 131L + ok + decls) % ModVal
  }
  acc
}
