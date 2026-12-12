import Article from "../layouts/Article.tsx";

export default function ArticlePage() {
  return (
    <Article
      title={"A direction, built step by step."}
      description={
        "The path from a working interpreter toward a stable, useful language."
      }
      eyebrow={"Roadmap & future vision"}
    >
      <h2 id={"published--the-current-foundation"}>
        Published · The current foundation
      </h2>
      <p>
        <strong>v0.0.5-alpha.1</strong> provides typed functions, contracts,
        numerical vectors and tiles, runtime budgets, and relative source
        modules. This is the <a href={"/development/"}>published baseline</a>,
        with experimental syntax and APIs.
      </p>
      <h2 id="published-alpha6">Published alpha.6 · Source navigation foundations</h2>
      <p>
        <a href="/releases/">v0.0.6-alpha.1</a> adds opt-in source
        symbol/reference inspection and a finite-vector <code>rms</code>
        builtin. These capabilities remain experimental; there is no
        integrated LSP, GPU backend or native compilation command in that
        prerelease. Later alpha.13 adds opt-in cache and workspace-snapshot
        primitives for Rust editor hosts, not an integrated language server.
      </p>
      <h2 id="published-alpha63">Published alpha.6.3 · Deterministic numerical primitives</h2>
      <p>
        The <a href="/news/alpha6-ranking-temperature/">published alpha.6.3 update</a>
        {" "}adds <code>topk</code>, <code>topk_values</code>,
        <code>softmax_temp</code> and <code>logsoftmax_temp</code> to the
        experimental interpreter. The previous alpha.6.2 release added
        optional Rust embedding caches, but not an automatic incremental CLI.
        Internal scalar IR validation does not mean that a general native
        compiler has shipped.
      </p>
      <h2 id="published-alpha66">Published alpha.6.6 · Core input and typed tuples</h2>
      <p>
        The <a href="/news/alpha6-input-tuples/">alpha.6.6 prerelease</a>
        {" "}adds bounded redirected UTF-8 input, explicit text conversion
        and immutable heterogeneous tuples to the interpreter. It does not
        provide interactive prompts, general maps and arrays, BigInt or
        native execution of input/tuple operations.
      </p>
      <h2 id="published-alpha14">Published alpha.14 · Pattern diagnostics and Rust embedding</h2>
      <p>
        <a href="/news/alpha12-records-collections/">Alpha.12</a> added
        interpreter-backed records, variants, exhaustive matching, typed
        Option/Result and immutable list/map operations.
        <a href="/news/alpha13-editor-caches/"> Alpha.13</a> refined
        propagation and added cache eviction and workspace-safe snapshots.
        The earlier <a href="/news/alpha14-patterns-native/">alpha.14 release</a>
        improves nested destructuring diagnostics, live editor cache resizing
        and a restricted checked-integer ELF64 emitter for Rust hosts.
        These remain implementation building blocks, not a stable ABI, bundled
        LSP or a general native compilation command.
      </p>
      <h2 id="published-alpha15">Published alpha.15 · Bounded inspection and checked shifts</h2>
      <p>
        The <a href="/news/alpha15-runtime-kernels/">published alpha.15 prerelease</a>
        limits inspection file inputs to 1 MiB, accounts for equal-length
        string-comparison work in 64-byte steps and validates semantic-cache
        loader revisions. Experimental checked x86-64 ELF64 kernels add
        checked shifts and operator-span errors. CLI execution remains
        interpreter-backed, with no integrated LSP or general native compiler.
      </p>
      <h2 id="published-alpha5">Published alpha.5 · bounded tensors and native executables</h2>
      <p>The <a href="/news/v007-alpha5-tensors-native/">published v0.0.7-alpha.5</a>
        release adds shaped tensors, reverse-mode automatic differentiation,
        checked optimizers and explicit 128-bit fixed-width integer types.
        A narrow Linux x86-64 ELF64 executable backend handles bounded pure scalar
        programs only. These capabilities are experimental, not a full scientific
        or cross-platform native compilation toolchain.</p>
      <h2 id="published-v008-alpha2">Published v0.0.8-alpha.2 · correctness and numerical edge cases</h2>
      <p>See <a href="/news/v008-alpha2-compiler-correctness/">the current release overview</a> for project lookup behavior, small-value rounding and type complexity diagnostics.</p>
      <h2 id="published-v008-alpha1">Published v0.0.8-alpha.1 · collection access and runtime</h2>
      <p>The <a href="/news/v008-alpha1-collections-runtime/">v0.0.8-alpha.1 release</a> introduces MapKey constraints,
        Option-returning collection lookups, extended tensor differentiation and improved runtime accounting.
        These are published alpha features, not guarantees of stable APIs, a general native compiler or GPU support.</p>
      <h2 id="next-priorities">Next priorities · Reliable developer tooling</h2>
      <p>
        Source indexing offers a foundation for future editor integrations,
        and alpha.13 introduced generation-aware snapshots to reject stale host
        results, but an actual language server, comprehensive editor behavior
        and rename operations need separate implementation and testing. There is
        no guaranteed timetable.
      </p>
      <h2 id={"planned--stronger-language-and-library-foundations"}>
        Planned · Stronger language and library foundations
      </h2>
      <p>The source roadmap then calls for:</p>
      <ol>
        <li>Explicit constant-expression and library organization design.</li>
        <li>Expand released record/variant capabilities, bounded generic functions and callable values.</li>
        <li>Expand the experimental native object backend and developer tooling toward a complete toolchain.</li>
        <li>Domain-specific libraries.</li>
      </ol>
      <p>
        See the{" "}
        <a
          href={
            "https://github.com/scarp-lang/scarp/blob/afe8b5380c9d6c4774162e51c6c9bc8b90901671/README.md#prototype-limits-and-planned-roadmap"
          }
        >
          reviewed compiler roadmap
        </a>{" "}
        for the upstream ordering. Priorities may change as implementation
        reveals new requirements.
      </p>
      <h2 id="planned-scientific-computing">
        Planned · Scientific computing and numerical AI
      </h2>
      <p>
        Scientific programming is a long-term direction, grounded in Scarp’s
        existing finite vectors, matrix kernels and numerical validation.
        The sampled <code>sample_area</code> and
        <code>sample_slopes</code> functions shipped in
        <a href="https://github.com/scarp-lang/scarp/releases/tag/v0.0.6-alpha.4">
          alpha.6.4
        </a>, following the merged work in{" "}
        <a href="https://github.com/scarp-lang/scarp/pull/153">compiler PR #153</a>.
        These early primitives now have a separately reviewed alpha.5 successor
        with shaped tensors and selected automatic differentiation. ODE solvers,
        GPU execution, general-purpose scientific namespaces and a complete
        training stack remain outside the published release.
      </p>
      <p>
        Read the{" "}
        <a href="https://scarp-lang.github.io/scarp-docs/project/scientific-computing">
          scientific computing proposal
        </a>{" "}
        for the release gates, architecture and feature dependencies. Proposed
        library names are not available imports.
      </p>
      <h2 id={"future-vision--ai-development-with-less-friction"}>
        Future vision · AI development with less friction
      </h2>
      <p>
        Scarp aims to make AI development more approachable through language and
        tooling design. Today’s numerical values are an early foundation. A
        complete AI framework, GPU execution, wider tensor coverage,
        and a mature package ecosystem require separate design and
        implementation milestones; alpha.5 already provides selected bounded
        automatic differentiation and optimizers.
      </p>
      <p>
        <a href={"/ai/"}>Explore the AI direction →</a>
      </p>
      <h2 id={"toward-v100"}>Toward v1.0.0</h2>
      <p>
        A stable release should be grounded in a documented language contract,
        reliable tools and packages, conformance tests, compatibility
        expectations, and clear limitations. These are readiness goals for this
        project hub, not a claim that the compiler team has committed to a fixed
        release checklist.
      </p>
      <p>
        There is no announced v1.0.0 date. We track concrete capabilities and
        reviewed evidence instead of arbitrary completion percentages.
      </p>
      <p>
        <a href={"/releases/"}>See available releases</a> ·{" "}
        <a href={"/contribute/"}>Contribute to the next step</a>
      </p>
    </Article>
  );
}
