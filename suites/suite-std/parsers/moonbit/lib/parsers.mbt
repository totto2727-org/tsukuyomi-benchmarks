///|
const ModVal : Int64 = 1_000_000_000_039L

///|
const LowerHex : String = "0123456789abcdef"

///|
const UpperHex : String = "0123456789ABCDEF"

///|
fn hex_nibble(ch : Int32) -> Int32 {
  if ch >= '0'.to_int() && ch <= '9'.to_int() {
    ch - '0'.to_int()
  } else if ch >= 'a'.to_int() && ch <= 'f'.to_int() {
    ch - 'a'.to_int() + 10
  } else if ch >= 'A'.to_int() && ch <= 'F'.to_int() {
    ch - 'A'.to_int() + 10
  } else {
    -1
  }
}

///|
fn parse_uuid(raw : String) -> FixedArray[Byte]? {
  if raw.length() != 36 {
    return None
  }
  let dash = '-'.to_int()
  if raw.code_unit_at(8).to_int() != dash ||
    raw.code_unit_at(13).to_int() != dash ||
    raw.code_unit_at(18).to_int() != dash ||
    raw.code_unit_at(23).to_int() != dash {
    return None
  }
  let out : FixedArray[Byte] = FixedArray::make(16, b'\x00')
  let mut bi = 0
  let mut i = 0
  while i < 36 {
    if i == 8 || i == 13 || i == 18 || i == 23 {
      i = i + 1
      continue
    }
    let hi = hex_nibble(raw.code_unit_at(i).to_int())
    let lo = hex_nibble(raw.code_unit_at(i + 1).to_int())
    if hi < 0 || lo < 0 {
      return None
    }
    out[bi] = ((hi << 4) | lo).to_byte()
    bi = bi + 1
    i = i + 2
  }
  Some(out)
}

///|
fn format_uuid(u : FixedArray[Byte]) -> String {
  let sb = StringBuilder()
  for i = 0; i < 16; i = i + 1 {
    if i == 4 || i == 6 || i == 8 || i == 10 {
      sb.write_char('-')
    }
    let b = u[i].to_int()
    sb.write_char(LowerHex.code_unit_at((b >> 4) & 0x0f).unsafe_to_char())
    sb.write_char(LowerHex.code_unit_at(b & 0x0f).unsafe_to_char())
  }
  sb.to_string()
}

///|
fn is_unreserved(b : Int32) -> Bool {
  (b >= 'A'.to_int() && b <= 'Z'.to_int()) ||
  (b >= 'a'.to_int() && b <= 'z'.to_int()) ||
  (b >= '0'.to_int() && b <= '9'.to_int()) ||
  b == '-'.to_int() ||
  b == '.'.to_int() ||
  b == '_'.to_int() ||
  b == '~'.to_int()
}

///|
fn push_pct_byte(sb : StringBuilder, b : Int32) -> Unit {
  if is_unreserved(b) {
    sb.write_char(b.unsafe_to_char())
  } else {
    sb.write_char('%')
    sb.write_char(UpperHex.code_unit_at((b >> 4) & 0x0f).unsafe_to_char())
    sb.write_char(UpperHex.code_unit_at(b & 0x0f).unsafe_to_char())
  }
}

///|
fn percent_encode_rfc3986(raw : String) -> String {
  let sb = StringBuilder()
  for ch in raw {
    let cp = ch.to_int()
    if cp <= 0x7f {
      push_pct_byte(sb, cp)
    } else if cp <= 0x7ff {
      push_pct_byte(sb, 0xc0 | (cp >> 6))
      push_pct_byte(sb, 0x80 | (cp & 0x3f))
    } else if cp <= 0xffff {
      push_pct_byte(sb, 0xe0 | (cp >> 12))
      push_pct_byte(sb, 0x80 | ((cp >> 6) & 0x3f))
      push_pct_byte(sb, 0x80 | (cp & 0x3f))
    } else {
      push_pct_byte(sb, 0xf0 | (cp >> 18))
      push_pct_byte(sb, 0x80 | ((cp >> 12) & 0x3f))
      push_pct_byte(sb, 0x80 | ((cp >> 6) & 0x3f))
      push_pct_byte(sb, 0x80 | (cp & 0x3f))
    }
  }
  sb.to_string()
}

///|
pub fn run_parsers() -> Int64 {
  let raw_uuid = "550e8400-e29b-41d4-a716-446655440000"
  let raw_url = "https://example.com/api/v1/search?q=tsukuyomi lang&page=2"
  let base = 1_766_707_200_000L
  let mut p1 = 0L
  for i = 0; i < 50_000; i = i + 1 {
    let ok = match parse_uuid(raw_uuid) {
      Some(u) => format_uuid(u).length().to_int64()
      None => 0L
    }
    p1 = (p1 * 131L + ok) % ModVal
  }
  let mut p2 = 0L
  for i = 0; i < 50_000; i = i + 1 {
    let enc = percent_encode_rfc3986(raw_url)
    p2 = (p2 * 131L + enc.length().to_int64()) % ModVal
  }
  let mut p3 = 0L
  for n = 50_000; n >= 1; n = n - 1 {
    let dt_ms = base + n.to_int64() + 42_000L
    p3 = (p3 * 131L + dt_ms % 1_000_003L) % ModVal
  }
  (p1 + p2 + p3) % ModVal
}
