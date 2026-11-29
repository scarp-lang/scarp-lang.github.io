import Article from "../../layouts/Article.tsx";
import { project } from "../../data/project.ts";

const release = { tag: "v0.0.7-alpha.5", date: "2026-11-29", source: "e36ad4164244742bdfea65465783e274686dacda" } as const;

export default function V007Alpha5() {
  const evidence = project.repo + "/releases/tag/" + release.tag;
  const source = project.repo + "/blob/" + release.source;
  return (
    <Article
      title="Scarp v0.0.7-alpha.5: tensors, gradients and bounded native executables"
      description="Shaped tensors, checked reverse-mode differentiation, optimizers and fixed-width integer types, plus restricted native Linux x86-64 scalar executables."
      eyebrow="Language prerelease · Published source" date={release.date}>
      <p><strong>{release.tag}</strong> was published on 29 November 2026 from{" "}
        <a href={project.repo + "/commit/" + release.source}>{release.source}</a>.
        This is a new experimental release, separate from the historical website example baseline.</p>
      <h2 id="tensors">Shaped tensors in the interpreter</h2>
      <p>Shaped floating-point tensors support checked indexing, broadcasting,
        batched matrix multiplication, reshape, transpose, concatenation and reductions.
        Shapes and operations have explicit execution budgets. No GPU backend is claimed.</p>
      <p>Try <code>scarp exec examples/tensor_learning.srp</code> with the{" "}
        <a href={source + "/examples/tensor_learning.srp"}>source-pinned tensor example</a>
        {" "}for a matrix forward pass, gradient and weight update. The{" "}
        <a href={source + "/examples/tensor_or_network.srp"}>two-layer network example</a>
        {" "}trains using checked tensor adjoints.</p>
      <h2 id="autodiff">Bounded automatic differentiation and optimizers</h2>
      <p>Supported scalar and tensor expressions can be differentiated using reverse mode.
        SGD, Adam and AdamW optimizer updates are available in the interpreter.
        Unsupported operations or exhausted budgets produce diagnostics. Immutable
        tensor views share storage and bounded scratch space is reused across calls.
        This is not a claim of unrestricted graphs or production training scale.</p>
      <h2 id="integers">Typed fixed-width integers and generic constraints</h2>
      <p>Source-visible signed and unsigned integers extend through 128 bits.
        Generic integer operators can be constrained with <code>Integral</code> and{" "}
        <code>Bitwise</code>. Existing float, decimal and BigInt source semantics remain.</p>
      <h2 id="native">Experimental standalone Linux executables</h2>
      <p>A restricted native backend can emit standalone Linux x86-64 ELF64
        executables for bounded pure scalar programs. This differs from
        <code> scarp native-object</code> relocatable output and from
        <code> scarp exec</code>, which continues to interpret source.
        Unsupported constructs, including native tensor operations, are rejected.
        There is no general native compiler, cross-platform executable guarantee
        or stable ABI.</p>
      <h2 id="bigint">Checksummed BigInt files and Lifetime improvements</h2>
      <p>The experimental BigInt file converter uses the checksummed{" "}
        <code>SCBIGV01</code> format. The interpreter also releases dead bindings
        after their last use along the execution path. These changes do not
        establish unbounded memory or a general cycle collector.</p>
      <h2 id="upgrade">Installing and verifying</h2>
      <p>Windows x64, Linux x64 GNU and Apple Silicon macOS archives are
        published. Independently check their SHA-256 digests using the{" "}
        <a href="/downloads/">download verification guide</a> and review the{" "}
        <a href="/compatibility/">website fixture coverage</a>.</p>
      <h2 id="evidence">Published evidence</h2>
      <p>Read the <a href={evidence}>official release notes and assets</a>,{" "}
        <a href="/migration/">migration history</a> and{" "}
        <a href="/news/v007-alpha4-recursion-bigint/">historical alpha.4 overview</a>.
        This prerelease is not a production-readiness certification.</p>
    </Article>
  );
}
