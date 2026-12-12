import Article from "../../layouts/Article.tsx";
import { project } from "../../data/project.ts";

const release = {
  tag: "v0.0.8-alpha.2",
  date: "2026-12-10",
  source: "65dd873ef80347ca31b29b2e0e7b3d798337a568",
} as const;

export default function V008Alpha2() {
  return (
    <Article title="Scarp v0.0.8-alpha.2: compiler correctness and numerical edge cases"
      description="Clearer project lookup errors, more accurate tiny sampled areas and quantiles, and a precise diagnostic for nominal type complexity."
      eyebrow="Language prerelease" date={release.date}>
      <p><strong>{release.tag}</strong> was published on 10 December 2026 from
        {" "}<a href={project.repo + "/commit/" + release.source}>{release.source}</a>.</p>
      <h2 id="project-discovery">Project discovery</h2>
      <p>When looking up a project manifest, the compiler now preserves actionable
        errors instead of confusing them with ordinary fallback cases. See
        {" "}<a href={project.repo + "/pull/449"}>the project lookup change</a>.</p>
      <h2 id="small-numbers">Small numerical values</h2>
      <p>Sampled integration preserves tiny nonzero areas, including through
        {" "}<code>sample_cumulative_area</code>. Median and quantile also round
        very small midpoints correctly. These fixes do not make floating-point
        arithmetic exact. See <a href={project.repo + "/pull/456"}>sample integration</a>
        {" "}and <a href={project.repo + "/pull/457"}>order statistics</a>.</p>
      <h2 id="type-complexity">Type complexity</h2>
      <p>When a nominal annotation expands beyond the supported budget, the compiler
        now reports <a href={project.repo + "/pull/458"}>the complexity limit</a>.
        The limit itself has not been lifted.</p>
      <h2 id="downloads">Archives and compatibility</h2>
      <p>Windows x64, Linux x64 GNU and Apple Silicon macOS have checksummed
        packages. Use the <a href="/downloads/">download verification guide</a> and
        check <a href="/compatibility/">which examples were replayed</a>.</p>
      <p><a href={project.repo + "/releases/tag/" + release.tag}>Official release and files</a>
        {" "}· <a href="/news/v008-alpha1-collections-runtime/">Previous alpha.1</a>.
        Both releases are experimental, not stable.</p>
    </Article>
  );
}
