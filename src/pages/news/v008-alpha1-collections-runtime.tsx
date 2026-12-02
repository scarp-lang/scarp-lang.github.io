import Article from "../../layouts/Article.tsx";
import { project } from "../../data/project.ts";

const release = { tag: "v0.0.8-alpha.1", date: "2026-12-01", source: "1fb543716cdac3ecf99d271a071c3129cfc6ab86" } as const;

export default function V008Alpha1() {
  return (
    <Article title="Scarp v0.0.8-alpha.1: collection access and runtime improvements"
      description="Option-returning collection access, MapKey constraints, scalar IR improvements, tensor differentiation and bounded runtime accounting."
      eyebrow="Language prerelease · Published source" date={release.date}>
      <p><strong>{release.tag}</strong> was published on 1 December 2026 from the exact
        source commit <a href={project.repo + "/commit/" + release.source}>{release.source}</a>.
        Native binary packages became available on 2 December.</p>
      <h2 id="collections">Collection access and generic constraints</h2>
      <p>The release introduces <code>MapKey</code> for integer, boolean and string map keys.
        <code> map_get</code>, <code>array_get</code> and <code>list_get</code> expose Option-returning
        access. Review the release-specific reference before migrating programs that use collection access.</p>
      <h2 id="compiler">Compiler and runtime changes</h2>
      <p>The published release notes describe verified scalar IR optimizations for constant branches
        and array selections, stronger file and manifest validation, interpreter frame reuse
        and input-allocation accounting.</p>
      <h2 id="numerics">Numerical computing</h2>
      <p>Tensor differentiation and vector-Jacobian products, training kernels, optimizers and
        learning-rate scheduling have been extended. These are experimental capabilities,
        not a guarantee of general GPU execution or production training support.</p>
      <h2 id="downloads">Native packages and compatibility</h2>
      <p>Windows x64, Linux x64 GNU and Apple Silicon macOS packages have individual
        SHA-256 checksum files and a combined manifest. <code>scarp exec</code> remains the
        source execution path; the experimental native backend is not a general compiler.</p>
      <p>See the <a href="/downloads/">download verification guide</a>, <a href="/compatibility/">fixture coverage</a>,
        and <a href="/news/v007-alpha5-tensors-native/">previous alpha.5 overview</a>.</p>
      <p><a href={project.repo + "/releases/tag/" + release.tag}>Official release and assets</a>.
        This prerelease is experimental, not a production-readiness certification.</p>
    </Article>
  );
}
