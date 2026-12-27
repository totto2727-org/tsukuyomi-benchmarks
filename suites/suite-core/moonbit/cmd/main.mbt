///|
fn main {
  let args = @env.args()
  let mode = if args.length() > 1 { args[1] } else { "all" }
  match mode {
    "w1" => println("w1_pure_cpu=\{@lib.run_w1()}")
    "w2" => println("w2_adt_memory=\{@lib.run_w2()}")
    "w3" => println("w3_buffer_scan=\{@lib.run_w3()}")
    "w4" => println("w4_effect_handlers=\{@lib.run_w4()}")
    "w5" => println("w5_simd_math=\{@lib.run_w5()}")
    _ => {
      println("w1_pure_cpu=\{@lib.run_w1()}")
      println("w2_adt_memory=\{@lib.run_w2()}")
      println("w3_buffer_scan=\{@lib.run_w3()}")
      println("w4_effect_handlers=\{@lib.run_w4()}")
      println("w5_simd_math=\{@lib.run_w5()}")
    }
  }
}
