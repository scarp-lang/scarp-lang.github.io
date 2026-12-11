import { hindiSearchAliases } from "./search-hi.ts";

export interface SearchEntry {
  path: string;
  title: string;
  section: string;
  summary: string;
  keywords: readonly string[];
}

/** Reviewed website routes, not a crawler or a live compiler feature feed. */
export const searchEntries: readonly SearchEntry[] = [
  { path: "/", title: "Scarp home", section: "Overview", summary: "Introduction, verified language examples, current status, and next steps.", keywords: ["start", "programming", "language", "official"] },
  { path: "/ecosystem/", title: "Scarp ecosystem", section: "Projects", summary: "Find the compiler, official docs, browser Playground, Scarp by Example, and VS Code extension.", keywords: ["projects", "tools", "vscode", "playground", "docs", "editor", "learn", "wasm", "examples"] },
  { path: "/features/", title: "Language features", section: "Language", summary: "Variables, typed functions, source modules, vectors, and numerical foundations.", keywords: ["syntax", "bind", "var", "funcra", "modules", "tiles"] },
  { path: "/development/", title: "Development status", section: "Project", summary: "What is implemented, what is experimental, and what is still planned.", keywords: ["progress", "compiler", "limitations", "status", "verification", "systems programming", "kernel", "operating system", "freestanding", "native ABI", "memory management"] },
  { path: "/roadmap/", title: "Roadmap", section: "Project", summary: "Milestones, priorities, and the path toward the first stable Scarp release.", keywords: ["future", "planned", "milestones", "stable", "progress"] },
  { path: "/compatibility/", title: "Compiler compatibility", section: "Developer guidance", summary: "Evidence-backed results for the historical and current published Scarp compiler examples, including exact compiler revisions and CLI changes.", keywords: ["version", "examples", "verify", "exec", "run", "source", "tested", "fixtures", "alpha"] },
  { path: "/migration/", title: "Scarp CLI migration guide", section: "Developer guidance", summary: "Move from legacy run and check to exec and static verify, compare release milestones, and use alpha.18 automatic project or default source execution.", keywords: ["migration", "upgrade", "migrate", "cli", "check", "verify", "exec", "modules", "alpha", "projects", "legacy", "versions"] },
  { path: "/releases/", title: "Releases", section: "Get Scarp", summary: "Published compiler versions, alpha release information, and release history.", keywords: ["version", "changelog", "prerelease", "tags", "alpha"] },
  { path: "/downloads/", title: "Downloads", section: "Get Scarp", summary: "Verified interpreter archives, supported platforms, and checksums.", keywords: ["install", "installation", "windows", "linux", "macos", "checksum", "binary"] },
  { path: "/learn/", title: "Learn Scarp", section: "Learning", summary: "Get started with a first Scarp program and discover learning paths.", keywords: ["tutorial", "guide", "hello world", "beginner", "first program", "syntax"] },
  { path: "/ai/", title: "AI development direction", section: "Language", summary: "Numerical capabilities today and longer-term artificial intelligence plans.", keywords: ["machine learning", "neural", "numerics", "tensor", "tiles", "artificial intelligence"] },
  { path: "/community/", title: "Community", section: "Connect", summary: "Find Scarp discussions, GitHub, social channels, and community resources.", keywords: ["discord", "social", "github", "discuss", "help"] },
  { path: "/contribute/", title: "Contributing", section: "Connect", summary: "Ways to help develop Scarp, review changes, and report issues.", keywords: ["contributors", "pull request", "issues", "code", "guidelines"] },
  { path: "/faq/", title: "Frequently asked questions", section: "Help", summary: "Answers to common questions about the language, its maturity, and tooling.", keywords: ["questions", "answers", "faq", "license", "help"] },
  { path: "/support/", title: "Support", section: "Help", summary: "Get troubleshooting guidance or prepare a useful bug report.", keywords: ["bug", "report", "contact", "troubleshoot", "security", "issue"] },
  { path: "/news/v008-alpha2-compiler-correctness/", title: "Scarp v0.0.8-alpha.2: compiler correctness and numerical edge cases", section: "News", summary: "Clearer project lookup errors, more accurate tiny sampled areas and quantiles, and a precise diagnostic for nominal type complexity.", keywords: ["v0.0.8-alpha.2", "sample_area", "sample_cumulative_area", "tiny midpoint rounding", "project manifest", "nominal type complexity"] },
  { path: "/news/v008-alpha1-collections-runtime/", title: "Scarp v0.0.8-alpha.1: collection access and runtime improvements", section: "News", summary: "Option-returning collection access, MapKey constraints, scalar IR improvements, tensor differentiation and bounded runtime accounting.", keywords: ["v0.0.8-alpha.1", "MapKey", "map_get", "array_get", "list_get", "Option", "vector-Jacobian product", "learning-rate scheduling"] },
  { path: "/news/v007-alpha5-tensors-native/", title: "Scarp v0.0.7-alpha.5: tensors, gradients and bounded native executables", section: "News", summary: "Shaped tensors, checked reverse-mode differentiation, SGD/Adam/AdamW, fixed-width 128-bit integers, restricted Linux scalar executables and SCBIGV01 files.", keywords: ["v0.0.7-alpha.5", "tensor broadcasting", "batched matmul", "reshape", "transpose", "tensor gradients", "automatic differentiation", "autodiff", "SGD", "AdamW", "ELF64 executable", "Integral", "Bitwise", "SCBIGV01"] },
  { path: "/news/v007-alpha4-recursion-bigint/", title: "Scarp v0.0.7-alpha.4: bounded native recursion and file-backed BigInt", section: "News", summary: "Bounded native recursion, nested frame aggregates, contextual generic inference and experimental file-backed exact arithmetic.", keywords: ["v0.0.7-alpha.4", "native recursion", "mutual recursion", "nested aggregates", "file-backed BigInt", "scarp bigint", "ELF64"] },
  { path: "/news/v007-alpha3-generics-native/", title: "Scarp v0.0.7-alpha.3: generics, strings and native aggregate locals", section: "News", summary: "Bounded generic specialization, contextual inference, Option and Result payloads, raw and multiline strings, flat native aggregate locals and interpreter value retirement.", keywords: ["v0.0.7-alpha.3", "generic funcra", "generic specialization", "contextual inference", "raw literals", "multiline literals", "native-object", "aggregate locals"] },
  { path: "/news/v007-alpha1-native-loops/", title: "Scarp v0.0.7-alpha.1: native loops and numerical operations", section: "News", summary: "Experimental Rust ELF64 functions with up to 16 integer arguments, counted repeats, nested loop control, interpreter frame reuse, array_concat, variadic GCD/HCF/LCM and softplus.", keywords: ["v0.0.7-alpha.1", "systems programming", "elf64", "native loops", "frame reuse", "array_concat", "integer_gcd", "integer_hcf", "integer_lcm", "softplus", "token cache"] },
  { path: "/news/alpha20-native-decimal-tuples/", title: "Scarp alpha.20: native integer functions, decimal literals and tuples", section: "News", summary: "Published Rust-only Linux x86-64 ELF64 emitter, exact decimal literals, persistent tuple replacement, numeric tuple ordering and lowercase project manifests.", keywords: ["alpha20", "alpha.20", "native", "elf64", "integer", "decimal", "tuple", "project manifest", "rust embedding", "host quota", "systems programming"] },
  { path: "/news/alpha19-host-callables/", title: "Scarp alpha.19: Rust host callable handles and execution quotas", section: "News", summary: "Alpha.19 adds checked named callable handles, TypeRegistry::accepts_callable, ExecutionUsage and HostInvocationLedger to the experimental Rust embedding API; no source-level closures or function values.", keywords: ["alpha19", "alpha.19", "host", "rust", "callable", "functions", "type registry", "signature", "purity", "effect", "function handle", "rebind", "module export", "execution usage", "host invocation ledger", "quota", "lifetime", "not closures", "prerelease"] },
  { path: "/news/alpha18-exec-lifetime/", title: "Scarp alpha.18: unified exec, Lifetime and immutable array_set", section: "News", summary: "Alpha.18 adds automatic scarp exec entrypoint selection and prompts, immutable array_set, and Lifetime empty-view storage hardening.", keywords: ["alpha18", "scarp exec", "exec", "no arguments", "automatic prompts", "input", "project", "src/main.srp", "array_set", "immutable arrays", "lifetime", "empty view", "release"] },
  { path: "/news/alpha17-arrays-input/", title: "Scarp alpha.17: array traversal and Boolean prompts", section: "News", summary: "Alpha.17 introduces array_len, typed array_get_or fallbacks, exact input_boolean with --interactive, and fixed-array diagnostics.", keywords: ["alpha17", "array_len", "array_get_or", "array length", "repeat", "fallback", "input_boolean", "boolean prompt", "true false", "E0084", "E0055", "E0063", "array traversal", "prerelease"] },
  { path: "/news/alpha16-order-statistics/", title: "Scarp alpha.16: order statistics and Unicode utilities", section: "News", summary: "Alpha.16 adds interpreter median and quantile, Unicode case/reversal/count functions, checked integer and 64-bit bit helpers.", keywords: ["alpha16", "median", "quantile", "type 7", "unicode", "text_reverse", "text_lower", "text_upper", "text_count", "bits_rotate_left", "integer_gcd", "statistics", "prerelease"] },
  { path: "/news/alpha15-runtime-kernels/", title: "Scarp alpha.15: bounded inspections and checked ELF64 shifts", section: "News", summary: "Alpha.15 bounds inspection files, charges string comparison work, validates semantic cache revisions and adds restricted checked ELF64 shifts.", keywords: ["alpha15", "shift", "checked shift", "shift kernel", "elf64", "1 mib", "inspect ast", "inspect tokens", "constant evaluation", "string comparison", "revision mismatch", "semantic cache", "native", "prerelease"] },
  { path: "/news/alpha14-patterns-native/", title: "Scarp alpha.14: precise patterns and checked native arithmetic", section: "News", summary: "Alpha.14 improves nested destructuring diagnostics, editor cache resizing and Rust-only checked integer ELF64 object emission.", keywords: ["alpha14", "nested pattern", "missing comma", "destructuring", "diagnostic span", "set_limits", "checked integer kernel", "elf64", "arithmetic", "editor cache", "native emitter", "prerelease"] },
  { path: "/news/alpha13-editor-caches/", title: "Scarp alpha.13: cache control and editor snapshot safety", section: "News", summary: "Alpha.13 refines Option/Result propagation, bounded Rust compiler cache retention and workspace generation-aware diagnostics.", keywords: ["alpha13", "cache", "retention", "revision", "eviction", "workspace generation", "editor", "diagnostics", "option", "result", "prerelease"] },
  { path: "/news/alpha12-records-collections/", title: "Scarp alpha.12: typed records, variants and collections", section: "News", summary: "Experimental records, variants, destructuring, exhaustive match, option/result, immutable lists, maps and task-board tests.", keywords: ["alpha12", "records", "variants", "destructuring", "exhaustive", "match", "option", "result", "list", "map", "task board", "collections", "release"] },
  { path: "/news/alpha11-exact-decimal/", title: "Scarp alpha.11: exact decimal arithmetic", section: "News", summary: "Experimental exact decimal arithmetic, explicit rounding and conversions, decimal input and interpreter limits.", keywords: ["alpha11", "decimal", "base 10", "rounding", "precision", "input_decimal", "exact", "release"] },
  { path: "/news/alpha10-interactive-arrays/", title: "Scarp alpha.10: interactive input and fixed arrays", section: "News", summary: "Alpha.10 supports --interactive prompts, --input-file, exact stdout/stderr fixtures, typed fixed arrays and expanded BigInt.", keywords: ["alpha10", "interactive", "ask_or", "input_integer", "input_bigint", "input file", "fixed array", "array", "stdout", "stderr", "bitwise", "gcd", "release"] },
  { path: "/news/alpha9-bigint-reports/", title: "Scarp alpha.9: exact BigInt and structured test reports", section: "News", summary: "Alpha.9 adds bounded signed bigint arithmetic, explicit conversions, and scarp test --json=v2 diagnostics.", keywords: ["alpha9", "bigint", "big integer", "arbitrary precision", "digits", "json v2", "diagnostic", "failure phase", "test report", "release"] },
  { path: "/news/alpha8-project-tests/", title: "Scarp alpha.8: declarative projects and tests", section: "News", summary: "The alpha.8 prerelease introduces scarp.project, init/run, test discovery and execution, assertions, JSON reports and input fixtures.", keywords: ["alpha8", "release", "project", "manifest", "scarp.project", "init", "run", "test", "assert", "stdin", "filter", "json"] },
  { path: "/news/alpha6-conditional-unicode/", title: "Scarp alpha.6.7: conditional values and Unicode escapes", section: "News", summary: "Published alpha.6.7 adds value-returning if/elif/else expressions and Unicode scalar escapes in string literals.", keywords: ["conditional", "if", "elif", "else", "lazy", "unicode", "escape", "scalar", "alpha7", "release"] },
  { path: "/news/alpha6-input-tuples/", title: "Scarp alpha.6.6: input and typed tuples", section: "News", summary: "Published alpha.6.6 adds redirected read_line input, checked text conversions and immutable heterogeneous tuples with strict resource bounds.", keywords: ["read_line", "input", "stdin", "tuple", "text_to_integer", "text_to_float", "integer_to_text", "text_trim", "text_replace", "alpha6", "release"] },
  { path: "/news/alpha6-nucleus-correlation/", title: "Scarp alpha.6.5: Top-P and Pearson correlation", section: "News", summary: "Published alpha.6.5 adds deterministic nucleus selection, pearson_correlation and a narrow ELF64 integer-object emitter extension.", keywords: ["nucleus", "top_p", "top_p_values", "pearson_correlation", "correlation", "statistics", "probabilities", "alpha6", "release"] },
  { path: "/news/alpha6-ranking-temperature/", title: "Scarp alpha.6.3: Top-K and temperature softmax", section: "News", summary: "The experimental published alpha.6.3 adds deterministic topk score ranking, temperature-controlled softmax and internal scalar IR correctness work.", keywords: ["alpha6", "alpha3", "topk", "topk_values", "softmax_temp", "logsoftmax_temp", "temperature", "ranking", "inference", "numerical", "release"] },
  { path: "/news/alpha6-cache-apis/", title: "Scarp alpha.6.2: optional compiler caches", section: "News", summary: "Published alpha.6.2 adds opt-in bounded token, syntax and semantic caches plus dependency-aware invalidation and eviction through Rust APIs, not CLI flags.", keywords: ["cache", "caching", "invalidation", "syntax", "tokens", "semantic", "Rust", "embedding", "alpha6", "release"] },
  { path: "/news/alpha6-symbol-navigation/", title: "Scarp alpha.6: symbol navigation and vector RMS", section: "News", summary: "Published alpha.6 adds schema-v1 cross-file symbol/reference inspection and a finite vector RMS builtin, without an LSP or native compile CLI.", keywords: ["rms", "root mean square", "symbols", "references", "goto definition", "source navigation", "alpha6", "inspect", "compiler", "release"] },
  { path: "/news/alpha5-project-inspection/", title: "Scarp alpha.5: project module inspection", section: "News", summary: "Published alpha.5 supports project-directory module inspection and a restricted Rust embedding C11 emitter, without a native compile CLI.", keywords: ["release", "alpha", "C11", "c backend", "native", "inspect", "modules", "project", "embedding", "compiler", "code generation"] },
  { path: "/news/offline-projects/", title: "Scarp alpha.4: offline project workflows", section: "News", summary: "Scarp v0.0.5-alpha.4 adds offline create, verify and launch commands with a Scarp.project manifest.", keywords: ["release", "alpha", "project", "manifest", "create", "verify", "launch", "offline", "cli"] },
  { path: "/news/", title: "Project news", section: "News", summary: "Reviewed announcements and updates from the Scarp project.", keywords: ["announcements", "articles", "updates"] },
  { path: "/news/source-modules/", title: "Source modules arrive", section: "News", summary: "Release article covering imports, exports, and Scarp source modules.", keywords: ["module", "import", "export", "alias", "alpha"] },
  { path: "/news/official-website/", title: "Introducing the official website", section: "News", summary: "How the project hub connects to the documentation and community.", keywords: ["launch", "website", "docs", "introduction"] },
];

/** Preserve Indic vowel signs while folding Latin accents for search. */
function normalizeSearchText(value: string): string {
  return value.normalize("NFKD").toLowerCase()
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
}

function wordMatch(haystack: string, term: string): number {
  const words = normalizeSearchText(haystack).split(" ").filter(Boolean);
  if (words.includes(term)) return 3;
  if (words.some(word => word.startsWith(term))) return 2;
  if (term.length >= 4 && words.some(word => word.includes(term))) return 1;
  return 0;
}

/** All query terms must match. Titles and keywords rank above descriptions. */
export function searchEntriesFor(
  query: string,
  entries: readonly SearchEntry[] = searchEntries,
): SearchEntry[] {
  const terms = [...new Set(normalizeSearchText(query).split(/\s+/).filter(Boolean))].slice(0, 8);
  if (terms.length === 0) return [...entries];

  const matches: { entry: SearchEntry; score: number; order: number }[] = [];
  entries.forEach((entry, order) => {
    let score = 0;
    for (const term of terms) {
      const strength = Math.max(
        wordMatch(entry.title, term) * 6,
        wordMatch(entry.keywords.join(" "), term) * 5,
        wordMatch(hindiSearchAliases[entry.path]?.join(" ") ?? "", term) * 5,
        wordMatch(entry.summary, term) * 2,
        wordMatch(entry.section, term) * 2,
        wordMatch(entry.path, term),
      );
      if (strength === 0) return;
      score += strength;
    }
    matches.push({ entry, score, order });
  });
  return matches.sort((a, b) => b.score - a.score || a.order - b.order).map(match => match.entry);
}
