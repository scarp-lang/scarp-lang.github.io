import Article from "../layouts/Article.tsx";
import { huggingFace } from "../data/project.ts";
import { publishedCompiler } from "../data/releases.ts";

export default function ArticlePage() {
  return (
    <Article
      title={"A numerical foundation. An AI ambition."}
      description={
        "Where Scarp’s AI development direction stands today, and what still needs to be built."
      }
      eyebrow={"AI development"}
    >
      <h2 id={"the-direction"}>The direction</h2>
      <p>
        Scarp’s long-term ambition is to make AI development more approachable
        through the language and its developer tools. That ambition guides
        exploration; it is not a claim of a finished AI ecosystem or a measured
        advantage over another language.
      </p>
      <h2 id={"available-today"}>Available today</h2>
      <p>
        The published <strong>v0.0.5-alpha.1</strong> interpreter includes
        finite binary64 values, immutable numerical vectors, and two-axis tiles.
        Numerical operations cover compensated reductions, scaled norms,
        softmax, log-space operations, matrix products, categorical losses,
        one-hot targets, and explicit loss gradients.
      </p>
      <p>
        Read the{" "}
        <a href={"https://scarp-lang.github.io/scarp-docs/language/numerics"}>
          numerical guide
        </a>{" "}
        and the compiler’s{" "}
        <a
          href={
            "https://github.com/scarp-lang/scarp/blob/afe8b5380c9d6c4774162e51c6c9bc8b90901671/docs/tiles.md"
          }
        >
          tile reference
        </a>
        .
      </p>
      <h2 id="alpha6-ranking">Newer published alpha.6.3 primitives</h2>
      <p>
        The separately published experimental{" "}
        <a href="https://github.com/scarp-lang/scarp/releases/tag/v0.0.6-alpha.3">
          v0.0.6-alpha.3
        </a>{" "}
        interpreter adds deterministic <code>topk</code> candidate ranking,
        <code>topk_values</code>, <code>softmax_temp</code> and
        <code>logsoftmax_temp</code> for finite vectors. These can support
        small score-selection experiments, but are neither a neural-network
        inference runtime nor random sampling. Read the{" "}
        <a href="/news/alpha6-ranking-temperature/">tested numerical examples</a>.
      </p>
      <h2 id="alpha5-tensors">Published alpha.5 · tensors and differentiation</h2>
      <p>The reviewed <a href={publishedCompiler.release}>{publishedCompiler.tag}</a> release
        adds interpreter-backed shaped float tensors, broadcasting, batched matrix multiplication,
        reshaping, reductions, bounded reverse-mode automatic differentiation and SGD/Adam/AdamW
        training updates. See <a href="/news/v007-alpha5-tensors-native/">the release evidence and limits</a>.
        This is not a GPU implementation, unrestricted autodiff graph or mature framework.</p>
      <h2 id="scarp-ai-data">Scarp AI Data on Hugging Face</h2>
      <p>
        The <a href={huggingFace.dataset}>Scarp AI Data dataset card on Hugging Face</a>{" "}
        describes compiler-pinned programming tasks, reference solutions, and
        executable checks. The project is under development; a training
        dataset has not been published.
      </p>
      <p>
        Visit the <a href={huggingFace.profile}>ScarpLang profile on Hugging Face</a>.
      </p>
      <h2 id={"what-that-enables"}>What that enables</h2>
      <p>
        You can explore small numerical programs, combine operations inside
        typed functions, and organize source across modules. Runtime quotas
        bound selected execution and numerical allocation resources.
      </p>
      <p>
        The older v0.0.5-alpha.1 numerical primitives provided explicit gradients,
        not a general differentiation engine. Alpha.5 now adds bounded automatic
        differentiation for supported scalar and tensor expressions.
      </p>
      <h2 id={"future-milestones"}>Future milestones</h2>
      <p>
        Broader tensor operators, GPU backends, production model-training infrastructure,
        domain libraries and a general native compiler still require further
        design, integration and testing. The published automatic differentiation
        and restricted Linux scalar executable backend are experimental.
      </p>
      <p>
        There are no published speed comparisons with Python, C++, or Rust, and
        no advertised model-training performance results.
      </p>
      <p>
        <a href={"/roadmap/"}>Follow the roadmap →</a> ·{" "}
        <a href={"https://github.com/scarp-lang/scarp/issues"}>
          Discuss a numerical use case →
        </a>
      </p>
    </Article>
  );
}
