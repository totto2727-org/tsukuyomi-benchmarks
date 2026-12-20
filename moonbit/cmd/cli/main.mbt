///|
fn main {
  let args = @env.args()
  let mode = if args.length() > 1 { args[1] } else { "all" }
  match mode {
    "w1" => println("w1_pure_cpu=\{@bench.run_w1()}")
    "w2" => println("w2_adt_memory=\{@bench.run_w2()}")
    "w3" => println("w3_buffer_scan=\{@bench.run_w3()}")
    "w4" => println("w4_effect_concurrency=\{@bench.run_w4()}")
    "all" => {
      println("w1_pure_cpu=\{@bench.run_w1()}")
      println("w2_adt_memory=\{@bench.run_w2()}")
      println("w3_buffer_scan=\{@bench.run_w3()}")
      println("w4_effect_concurrency=\{@bench.run_w4()}")
    }
    other => abort("unknown workload: \{other}")
  }
}
