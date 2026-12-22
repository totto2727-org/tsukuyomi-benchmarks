#include <re2/re2.h>

#include <chrono>
#include <iostream>
#include <string_view>

int main(int argc, char **argv) {
  if (argc != 5) return 1;
  const std::string_view mode(argv[1]);
  const re2::RE2 pattern(argv[2]);
  const std::string_view hit(argv[3]), miss(argv[4]);
  const auto matches = [&](std::string_view input) {
    return re2::RE2::PartialMatch(input, pattern);
  };
  if (!pattern.ok() || !matches(hit) || matches(miss)) return 1;
  if (mode == "verify") {
    std::cout << "ok\n";
    return 0;
  }
  const auto pairs = [&](int n) {
    int count = 0;
    for (int i = 0; i < n; ++i) {
      count += matches(hit);
      count += matches(miss);
    }
    return count;
  };
  if (mode != "measure" || pairs(1000) != 1000) return 1;
  using namespace std::chrono;
  const auto start = steady_clock::now();
  const auto count = pairs(100000);
  const auto elapsed = duration_cast<milliseconds>(steady_clock::now() - start);
  if (count != 100000) return 1;
  std::cout << elapsed.count() << '\n';
}
