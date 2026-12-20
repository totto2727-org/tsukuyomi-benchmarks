///|
pub fn run_w1() -> Int64 {
  @bench.run_w1()
}

///|
pub fn run_w2() -> Int64 {
  @bench.run_w2()
}

///|
pub fn run_w3() -> Int64 {
  @bench.run_w3()
}

///|
pub fn run_w4() -> Int64 {
  @bench.run_w4()
}

///|
pub fn run_w1_str() -> String {
  @bench.run_w1().to_string()
}

///|
pub fn run_w2_str() -> String {
  @bench.run_w2().to_string()
}

///|
pub fn run_w3_str() -> String {
  @bench.run_w3().to_string()
}

///|
pub fn run_w4_str() -> String {
  @bench.run_w4().to_string()
}
