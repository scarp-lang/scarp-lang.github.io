export const project = {
  name: 'Scarp',
  origin: 'https://scarp-lang.github.io',
  repo: 'https://github.com/scarp-lang/scarp',
  websiteRepo: 'https://github.com/scarp-lang/scarp-lang.github.io',
  docs: 'https://scarp-lang.github.io/scarp-docs/',
  version: '0.0.5-alpha.1',
  tag: 'v0.0.5-alpha.1',
  source: 'afe8b5380c9d6c4774162e51c6c9bc8b90901671',
  evidenceSource: '1d3b69a79bb0f656b4da3517560ce59e1e41f3bc',
  reviewed: '2026-11-01',
  release: 'https://github.com/scarp-lang/scarp/releases/tag/v0.0.5-alpha.1',
  contact: 'scarplang@gmail.com',
} as const;

export const sourceUrl = (path: string) => `${project.repo}/blob/${project.source}/${path}`;
export const verification = `${project.repo}/blob/${project.evidenceSource}/docs/releases/v0.0.5-alpha.1-validation.md`;

export const navigation = [
  ['Features', '/features/'], ['Ecosystem', '/ecosystem/'], ['Development', '/development/'],
  ['Roadmap', '/roadmap/'], ['Releases', '/releases/'],
  ['News', '/news/'], ['Docs ↗', project.docs], ['Community', '/community/'],
  ['Support', '/support/'],
] as const;

export const capabilities = [
  { number: '01', title: 'Clear foundations', text: 'Immutable bind and mutable var declarations, checked integers, finite floats, booleans, strings, and explicit output.', link: 'docs/variables.md', label: 'Language foundations' },
  { number: '02', title: 'Functions with intent', text: 'Typed funcra functions with named and default arguments, recursion, purity checks, and executable contracts.', link: 'docs/functions.md', label: 'Function reference' },
  { number: '03', title: 'A numerical starting point', text: 'Immutable vectors and two-axis tiles, stable reductions, softmax, matrix products, and explicit loss gradients.', link: 'docs/tiles.md', label: 'Numerical reference' },
  { number: '04', title: 'Programs that grow', text: 'Relative .srp source imports, explicit aliases, public functions and scalar constants, with cycle diagnostics.', link: 'docs/modules.md', label: 'Source modules' },
] as const;

export const downloads = [
  { name: 'Windows', architecture: 'x64 · MSVC', file: 'scarp-0.0.5-alpha.1-x86_64-pc-windows-msvc.zip', hash: '1726b45c5f41c71316708318477c6691ebff83245a09213b7fa29111b9405c1e' },
  { name: 'Linux', architecture: 'x64 · GNU', file: 'scarp-0.0.5-alpha.1-x86_64-unknown-linux-gnu.tar.gz', hash: 'd6c36ddccf69ce5f041c840ce44b05e0568c87046bbddc0f053f5ca125dcdf7e' },
  { name: 'macOS', architecture: 'ARM64 · Apple Silicon', file: 'scarp-0.0.5-alpha.1-aarch64-apple-darwin.tar.gz', hash: 'f4d8f1a1126c6e61682bce8735f9d70d482d864eb7143848e6b57892fd21da75' },
] as const;
export const downloadUrl = (file: string) => `${project.repo}/releases/download/${project.tag}/${file}`;

export const huggingFace = {
  profile: 'https://huggingface.co/ScarpLang',
  dataset: 'https://huggingface.co/datasets/ScarpLang/scarp-ai-data',
} as const;

export const socials = [
  ['GitHub', 'Source, issues & releases', 'https://github.com/scarp-lang'],
  ['Hugging Face', 'ScarpLang profile', huggingFace.profile],
  ['X', '@ScarpLang', 'https://x.com/ScarpLang'],
  ['YouTube', '@ScarpLang', 'https://www.youtube.com/@ScarpLang'],
  ['Instagram', '@scarplang', 'https://www.instagram.com/scarplang/'],
  ['Threads', '@scarplang', 'https://www.threads.net/@scarplang'],
  ['Bluesky', '@scarplang.bsky.social', 'https://bsky.app/profile/scarplang.bsky.social'],
  ['DEV Community', 'Scarp Programming Language', 'https://dev.to/scarplang'],
  ['Reddit', 'r/ScarpLang', 'https://www.reddit.com/r/ScarpLang/'],
] as const;

export const news = [
  { date: "2026-12-10", category: "Language release", title: "Scarp v0.0.8-alpha.2: compiler correctness and numerical edge cases", description: "Clearer project lookup errors, more accurate tiny sampled areas and quantiles, and a precise diagnostic for nominal type complexity.", href: "/news/v008-alpha2-compiler-correctness/" },
  { date: '2026-12-01', category: 'Language release', title: 'Scarp v0.0.8-alpha.1: collection access and runtime improvements', description: 'Option-returning collection access, MapKey constraints, scalar IR improvements, tensor differentiation and bounded runtime accounting.', href: '/news/v008-alpha1-collections-runtime/' },
  { date: '2026-11-29', category: 'Language release', title: 'Scarp v0.0.7-alpha.5: tensors, gradients and bounded native executables', description: 'Shaped tensor operations, bounded automatic differentiation and optimizers, fixed-width integers, restricted Linux native executables and checksummed BigInt files.', href: '/news/v007-alpha5-tensors-native/' },
  { date: '2026-11-28', category: 'Language release', title: 'Scarp v0.0.7-alpha.4: bounded native recursion and file-backed BigInt', description: 'Bounded native recursion, nested frame aggregates, contextual inference and file-backed exact arithmetic.', href: '/news/v007-alpha4-recursion-bigint/' },
  { date: '2026-11-27', category: 'Language release', title: 'Scarp v0.0.7-alpha.3: generics, strings and native aggregate locals', description: 'Bounded generic functions, contextual inference, string operators and literals, private flat native aggregate locals and interpreter value retirement.', href: '/news/v007-alpha3-generics-native/' },
  { date: '2026-11-25', category: 'Language release', title: 'Scarp v0.0.7-alpha.1: native loops and numerical operations', description: 'Experimental ELF64 integer functions with up to 16 arguments, bounded loops, reusable interpreter frames, fixed-array concatenation and variadic GCD/LCM.', href: '/news/v007-alpha1-native-loops/' },
  { date: '2026-11-24', category: 'Language release', title: 'Scarp alpha.20: native integer functions, decimal literals and tuples', description: 'Experimental Rust ELF64 integer function emission, exact decimal literals, persistent tuple replacement and numeric ordering, lowercase project manifests and nested host string quotas.', href: '/news/alpha20-native-decimal-tuples/' },
  { date: '2026-11-23', category: 'Language release', title: 'Scarp alpha.19: checked host callable handles', description: 'Experimental Rust function handles, export-safe selection, signature checks, deterministic ExecutionUsage receipts and HostInvocationLedger cumulative quotas; no first-class Scarp function values.', href: '/news/alpha19-host-callables/' },
  { date: '2026-11-22', category: 'Language release', title: 'Scarp alpha.18: one-command exec, Lifetime and array_set', description: 'Default-project discovery and automatic console prompts with scarp exec, persistent array_set updates, and safer empty numerical windows.', href: '/news/alpha18-exec-lifetime/' },
  { date: '2026-11-21', category: 'Language release', title: 'Scarp alpha.17: array traversal and Boolean prompts', description: 'Interpreter array_len, array_get_or with checked fallback evaluation, opt-in input_boolean and clearer nested array diagnostics.', href: '/news/alpha17-arrays-input/' },
  { date: '2026-11-20', category: 'Language release', title: 'Scarp alpha.16: order statistics and Unicode utilities', description: 'Bounded median and quantile, Unicode text operations, checked integer helpers and Rust cache/kernel maintenance.', href: '/news/alpha16-order-statistics/' },
  { date: '2026-11-19', category: 'Language release', title: 'Scarp alpha.15: bounded inspections and checked ELF64 shifts', description: 'One-megabyte inspection limits, string comparison step accounting, stale semantic-cache revision safeguards and checked Rust ELF64 shift kernels.', href: '/news/alpha15-runtime-kernels/' },
  { date: '2026-11-18', category: 'Language release', title: 'Scarp alpha.14: precise patterns and checked native arithmetic', description: 'Better nested-destructuring diagnostics, safer editor cache resizing and experimental checked integer ELF64 objects through Rust embedding.', href: '/news/alpha14-patterns-native/' },
  { date: '2026-11-17', category: 'Language release', title: 'Scarp alpha.13: cache control and editor snapshot safety', description: 'Option/Result propagation reuse, adjustable Rust compiler caches, revision eviction and workspace-aware static analysis.', href: '/news/alpha13-editor-caches/' },
  { date: '2026-11-16', category: 'Language release', title: 'Scarp alpha.12: typed records, variants and collections', description: 'Typed records and variants, exhaustive matching, option/result, immutable lists/maps and a multi-file task-board example.', href: '/news/alpha12-records-collections/' },
  { date: '2026-11-15', category: 'Language release', title: 'Scarp alpha.11: exact decimal arithmetic', description: 'Experimental exact base-10 decimal values, controlled rounding and explicit input/conversions, with interpreter-only execution.', href: '/news/alpha11-exact-decimal/' },
  { date: '2026-11-14', category: 'Language release', title: 'Scarp alpha.10: interactive input, fixed arrays and exact BigInt tools', description: 'New opt-in terminal prompts, UTF-8 input files, stdout/stderr test fixtures, immutable arrays and bounded number-theory operations.', href: '/news/alpha10-interactive-arrays/' },
  { date: '2026-11-13', category: 'Language release', title: 'Scarp alpha.9: exact BigInt and structured test diagnostics', description: 'This prerelease introduces bounded signed large integers and scarp test --json=v2 diagnostic reports with source locations.', href: '/news/alpha9-bigint-reports/' },
  { date: '2026-11-12', category: 'Language release', title: 'Scarp alpha.8: declarative projects and executable tests', description: 'The published prerelease adds scarp.project manifests, an offline project test runner, interpreter assertions and per-test input fixtures.', href: '/news/alpha8-project-tests/' },
  { date: '2026-11-11', category: 'Language release', title: 'Scarp alpha.6.7: conditional values and Unicode escapes', description: 'The published prerelease adds interpreter-only if/elif/else expressions with lazy branches and checked Unicode scalar escapes in strings.', href: '/news/alpha6-conditional-unicode/' },
  { date: '2026-11-10', category: 'Language release', title: 'Scarp alpha.6.6: program input, text and typed tuples', description: 'The published prerelease adds bounded UTF-8 line input, explicit text conversions and immutable heterogeneous tuples, with clear runtime and native-backend limits.', href: '/news/alpha6-input-tuples/' },
  { date: "2026-11-09", category: "Language release", title: "Scarp alpha.6.5: nucleus selection and Pearson correlation", description: "The published prerelease brings deterministic Top-P probability ranking, centered Pearson statistics and a narrow Rust-only ELF64 object emitter improvement.", href: "/news/alpha6-nucleus-correlation/" },
  { date: '2026-11-07', category: 'Language release', title: 'Scarp alpha.6.3: deterministic Top-K and temperature softmax', description: 'The published prerelease adds typed Top-K score ranking and stable temperature-aware probabilities, plus internal scalar IR verification.', href: '/news/alpha6-ranking-temperature/' },
  { date: '2026-11-06', category: 'Language release', title: 'Scarp alpha.6.2: optional compiler caches and invalidation', description: 'The new experimental prerelease adds opt-in Rust token, syntax and semantic caches with conservative dependency planning and source-scoped eviction.', href: '/news/alpha6-cache-apis/' },
  { date: '2026-11-05', category: 'Language release', title: 'Scarp alpha.6: symbol navigation and vector RMS', description: 'The published alpha.6 adds static, cross-file symbol/reference inspection and a finite-vector rms builtin, with explicit prerelease limits.', href: '/news/alpha6-symbol-navigation/' },
  { date: '2026-11-04', category: 'Language release', title: 'Scarp alpha.5: project inspection and experimental C11 emitter', description: 'Inspect explicit Scarp projects from the CLI and explore restricted scalar C11 code generation through a Rust embedding API.', href: '/news/alpha5-project-inspection/' },
  { date: '2026-11-03', category: 'Language release', title: 'Scarp alpha.4: projects you can create and launch', description: 'Create offline Scarp projects, verify them statically, and launch a manifest entrypoint with the published prerelease.', href: '/news/offline-projects/' },
  { date: '2026-11-01', category: 'Language release', title: 'Source modules arrive in v0.0.5-alpha.1', description: 'Relative imports, explicit exports, and a verified three-platform prerelease.', href: '/news/source-modules/' },
  { date: '2026-11-01', category: 'Project', title: 'A home for the language, and the work ahead', description: 'Introducing the official project hub and its connection to Scarp Docs.', href: '/news/official-website/' },
] as const;
