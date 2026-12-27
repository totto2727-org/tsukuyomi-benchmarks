///|
fn main {
  let args = @env.args()
  let mode = if args.length() > 1 { args[1] } else { "all" }
  match mode {
    "aos" => println("mono_aos_struct_scan=\{@lib.run_aos()}")
    "narrow" => println("mono_narrow_array_i8_f32=\{@lib.run_narrow()}")
    "hof" => println("mono_generic_hof_pipeline=\{@lib.run_hof()}")
    "sort" => println("mono_generic_container_sort=\{@lib.run_sort()}")
    _ => {
      println("mono_aos_struct_scan=\{@lib.run_aos()}")
      println("mono_narrow_array_i8_f32=\{@lib.run_narrow()}")
      println("mono_generic_hof_pipeline=\{@lib.run_hof()}")
      println("mono_generic_container_sort=\{@lib.run_sort()}")
    }
  }
}
