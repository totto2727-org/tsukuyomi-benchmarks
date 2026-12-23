#include <re2/re2.h>

#include <chrono>
#include <iostream>
#include <string>
#include <string_view>

template <typename Check>
int run(char **argv, Check check) {
  const std::string_view mode(argv[1]), hit(argv[3]), miss(argv[4]);
  const int n = std::stoi(argv[6]);
  const std::string_view a(argv[7]), b(argv[8]);
  const int factor = std::string_view(argv[5]) == "boolean" ? 1 : 2;
  const auto pairs = [&](int k) {
    int count = 0;
    for (int i = 0; i < k; ++i) {
      count += check(hit, a);
      count += check(miss, b);
    }
    return count;
  };
  if (n < 100 || !check(hit, a) || check(miss, b) != (factor == 2)) return 1;
  if (mode == "verify") {
    std::cout << "ok\n";
    return 0;
  }
  if (mode != "measure" || pairs(n / 100) != factor * (n / 100)) return 1;
  using namespace std::chrono;
  const auto start = steady_clock::now();
  const auto count = pairs(n);
  const auto elapsed = duration_cast<milliseconds>(steady_clock::now() - start);
  if (count != factor * n) return 1;
  std::cout << elapsed.count() << '\n';
  return 0;
}

int main(int argc, char **argv) {
  if (argc != 9) return 1;
  const re2::RE2 pattern(argv[2]);
  if (!pattern.ok()) return 1;
  const std::string_view op(argv[5]);
  if (op == "boolean") {
    return run(argv, [&](std::string_view s, std::string_view) {
      return re2::RE2::PartialMatch(s, pattern);
    });
  }
  if (op == "captures") {
    return run(argv, [&](std::string_view s, std::string_view want) {
      re2::StringPiece a, b, c;
      if (!re2::RE2::PartialMatch(s, pattern, &a, &b, &c)) return want.empty();
      return std::string(a) + "|" + std::string(b) + "|" + std::string(c) == want;
    });
  }
  if (op == "findAll") {
    return run(argv, [&](std::string_view s, std::string_view want) {
      std::string result;
      re2::StringPiece match;
      // The fixture requires a nonempty match, so each step advances.
      while (pattern.Match(s, 0, s.size(), re2::RE2::UNANCHORED, &match, 1)) {
        if (match.empty()) return false;
        if (!result.empty()) result += '|';
        result += match;
        s.remove_prefix(match.data() - s.data() + match.size());
      }
      return result == want;
    });
  }
  if (op == "replaceAll") {
    return run(argv, [&](std::string_view s, std::string_view want) {
      std::string result(s);
      re2::RE2::GlobalReplace(&result, pattern, "#");
      return result == want;
    });
  }
  return 1;
}
