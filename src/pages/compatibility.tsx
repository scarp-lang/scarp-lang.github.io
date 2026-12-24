import Article from "../layouts/Article.tsx";
import { exampleCompatibility, fixtureUrl, publishedFixtureUrl } from "../data/compatibility.ts";
import { project } from "../data/project.ts";
import { publishedCompiler } from "../data/releases.ts";

export default function CompatibilityPage() {
  return (
    <Article
      title="Compiler compatibility, tested."
      description="Know which Scarp compiler releases execute the actual examples on this website—and where the checks stop."
      eyebrow="Verified examples · Scarp prereleases"
      date={exampleCompatibility.reviewed}
    >
      <h2 id="versions">Two versions, one set of tested examples</h2>
      <p>
        GitHub Actions builds each interpreter at its pinned source commit and
        runs the same three Scarp programs. Each must exit successfully, produce
        exactly the checked-in stdout fixture, and pass its version-appropriate
        source validation command without unexpected output.
      </p>
      <div className="compat-table-wrap" role="region" aria-label="Compiler version compatibility" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th>Compiler</th>
            <th>Run program</th>
            <th>Validate source</th>
            <th>Checked result</th>
          </tr>
        </thead>
        <tbody>
          {exampleCompatibility.versions.map(version => (
            <tr key={version.tag}>
              <td><a href={project.repo + "/releases/tag/" + version.tag}>{version.tag}</a></td>
              <td><code>scarp {version.executionCommand} hello.srp</code></td>
              <td>
                <code>scarp {version.validationCommand} hello.srp</code>
                <small>{version.validationType}</small>
              </td>
              <td>{version.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p>
        <strong>Important:</strong> the historical <code>check</code> command in{" "}
        {project.tag} can evaluate program statements; it is not the same
        as the static-only <code>verify</code> command shipped since alpha.3.
      </p>

      <p>
        Changing CLI versions? The <a href="/migration/">version-by-version
        migration guide</a> explains which spellings are available in each
        published alpha and why <code>check</code> is not interchangeable
        with static-only <code>verify</code>.
      </p>

      <section aria-labelledby="compiler-rollout">
        <h2 id="compiler-rollout">Desktop compiler release and candidate</h2>
        <p>
          Use the <a href="https://github.com/scarp-lang/scarp/releases/tag/v0.0.8-alpha.7">published
          v0.0.8-alpha.7 archive</a> and its checksum when reproducing a desktop
          result. Check the compiler your terminal actually uses with <code>scarp --version</code>.
          The <a href="https://github.com/scarp-lang/scarp/pull/501">v0.0.8-alpha.8
          package candidate</a> is a review and CI record, not a download recommendation.
        </p>
        <p>
          In the candidate, project inspection uses the manifest root. Direct
          file commands still use the file's parent as their import boundary.
          Conditional expressions still require values of the same type on both
          paths; use a statement to print on either path. Installing a desktop
          archive does not change this site's Playground, Studio, or editor
          extension compatibility pins.
        </p>
      </section>

      <h2 id="fixtures">Exactly what was tested</h2>
      <ul>
        {exampleCompatibility.fixtureNames.map(name => (
          <li key={name}>
            <a href={fixtureUrl(name)}>{name}</a> ·{" "}
            <a href={fixtureUrl(name.replace(".srp", ".stdout"))}>expected output</a>
          </li>
        ))}
      </ul>
      <p>
        These are the files rendered in the homepage code explorer. The newer
        compiler passed the existing fixtures; that does not imply that all Scarp
        syntax, old CLI commands, libraries or other projects are compatible.
      </p>

      <h2 id="published-only">Published compiler numerical and language coverage</h2>
      <p>
        Additional examples for vector <code>rms</code>, deterministic{" "}
        <code>topk</code> ranking, temperature-aware{" "}
        <code>softmax_temp</code>/<code>logsoftmax_temp</code>,{" "}
        <code>top_p</code> nucleus selection and centered{" "}
        <code>pearson_correlation</code> and the new alpha.6.7{" "}
        <code>if</code>/<code>elif</code>/<code>else</code> expression with{" "}
        Unicode escapes run only with{" "}
        <a href={publishedCompiler.release}>{publishedCompiler.tag}</a>,
        not with the older baseline. Their exact stdout is checked,
        and <code>inspect symbols</code> and <code>inspect references</code>{" "}
        JSON outputs are checked for schema version 1 and declared kinds.
        These tests do not certify the whole symbol-index API or numerical library.
      </p>
      <p>
        Alpha.13 expands this interpreter coverage with two
        <a href={publishedCompiler.release}> release-tagged examples</a>:
        <code> typed_propagation.srp</code> checks concrete Option/Result
        propagation and <code>map_projection_snapshots.srp</code> checks ordered
        map keys/values and retained immutable snapshots. Their stdout is
        byte-for-byte checked. This does not test Rust cache eviction APIs.
      </p>
      <ul>
        {exampleCompatibility.publishedOnlyFixtureNames.map(name => (
          <li key={name}>
            <a href={publishedFixtureUrl(name)}>{name}</a> ·{" "}
            <a href={publishedFixtureUrl(name.replace(".srp", ".stdout"))}>expected stdout</a>
          </li>
        ))}
      </ul>
      <h2 id="reproducibility">Evidence and reproducibility</h2>
      <p>
        The two exact compiler source revisions, checked on an Ubuntu GitHub
        Actions runner, are:
      </p>
      <ul>
        {exampleCompatibility.versions.map(version => (
          <li key={version.tag}>
            {version.tag}:{" "}
            <a href={project.repo + "/commit/" + version.sourceCommit}>
              <code>{version.sourceCommit}</code>
            </a>
          </li>
        ))}
      </ul>
      <p>
        See the{" "}
        <a href={exampleCompatibility.workflow}>automated CI workflow and recent runs</a>,{" "}
        <a href={exampleCompatibility.sourceDirectory}>versioned fixture directory</a>,
        and <a href={project.websiteRepo + "/blob/main/scripts/test-examples.ts"}>test runner</a>.
        Future changes to examples or compiler versions must pass these
        checks before deployment.
      </p>
      <h2 id="project-workflow">Alpha.8 project and test workflow checks</h2>
      <p>
        The separate <a href={project.websiteRepo + "/blob/main/scripts/test-project-workflow.ts"}>compiler-backed integration test</a>
        executes <code>init</code>, <code>verify</code>, <code>run</code>
        and <code>project info --json</code> on a disposable
        <code>scarp.project</code> application. It checks that an empty
        suite fails with <code>--require-tests</code>, that
        <code>--list</code> discovers tests without running them, and that
        <code>--json</code> produces the documented report structure.
      </p>
      <p>
        The same smoke test executes
        <a href="/news/alpha8-project-tests/#tests"> example assertions</a>,
        a per-test UTF-8 <code>.stdin</code> fixture, a filtered run,
        and a deliberately failing assertion with E0065 diagnostics.
        It runs only with the pinned <a href={publishedCompiler.release}>{publishedCompiler.tag}</a>
        source in Linux CI. This does not certify all project CLI combinations,
        platforms or third-party code.
      </p>
      <h2 id="alpha18-coverage">Alpha.18 CLI and array-update verification</h2>
      <p>
        The pinned <a href={publishedCompiler.release}>{publishedCompiler.tag}</a>
        compiler executes and verifies the
        {" "}<a href={publishedFixtureUrl("array_updates.srp")}>array_updates.srp</a>
        fixture. Exact output proves <code>array_set</code> returns an
        updated snapshot while the original fixed array remains unchanged.
        The project test checks no-argument <code>scarp exec</code>,
        <code>src/main.srp</code> precedence, root <code>main.srp</code>
        fallback, and malformed manifest rejection. The Boolean prompt
        fixture runs both with and without <code>--interactive</code>.
      </p>
      <p>
        These are selected Linux interpreter tests, not a proof of every
        parser case, allocation quota or platform archive. Website CI does
        not measure <strong>Lifetime</strong> buffer retention, cycle collection
        or total process memory. See <a href="/news/alpha18-exec-lifetime/">release limits</a>.
      </p>
      <h2 id="alpha17-array-input">Alpha.17 arrays and interactive Boolean input</h2>
      <p>
        Originally introduced in <a href="/news/alpha17-arrays-input/">alpha.17</a>,
        <code>array_len</code>, <code>array_get_or</code> and
        <code>input_boolean</code> remain available in the pinned compiler. The published-only
        <code> array_traversal.srp</code> fixture checks typed fallback
        behavior and a repeat loop. The <code>order_statistics.srp</code>
        fixture exercises alpha.16's <code>median</code> and <code>quantile</code>.
        A separate <code>boolean_prompt.srp</code> fixture checks exact
        opt-in interactive input, expected stdout and diagnostic codes
        E0084 for a malformed line and E0055 for premature EOF.
        Linux CI executes and statically verifies their exact stdout, as well
        as the older documented fixtures.
      </p>
      <p>
        These tests do not exhaustively prove fallback side-effect evaluation,
        all Boolean input edge cases, the entire Unicode library, or
        cross-platform archive operation. They also do not verify the
        experimental Rust ELF64 backend or embedding cache APIs.
        See <a href="/news/alpha17-arrays-input/">alpha.17</a> and
        {" "}<a href="/news/alpha16-order-statistics/">alpha.16</a>
        for behavior and version-specific source references.
      </p>
      <h2 id="alpha15-rust-apis">Alpha.15 inspection and Rust host boundaries</h2>
      <p>
        The historical <a href="/news/alpha15-runtime-kernels/">alpha.15 prerelease</a>
        retains Scarp source and CLI command syntax. Inspections reject
        UTF-8 input files above 1 MiB; equal-length string comparisons charge
        a step per started 64 bytes. Rust semantic cache clients must handle
        revision mismatches, while checked ELF64 shift kernels validate
        shift counts from 0 through 63.
      </p>
      <p>
        The Linux CI fixtures on this page cover selected source execution,
        static verification and project commands. They do <strong>not</strong>
        verify inspection size boundaries, string work-limit edge cases,
        Rust cache revision behavior, checked shifts or Windows/macOS binaries.
        See <a href="/news/alpha15-runtime-kernels/">alpha.15 details and limits</a>.
      </p>
      <h2 id="alpha14-rust-apis">Alpha.14 Rust embedding API boundaries</h2>
      <p>
        The earlier <a href={project.repo + "/releases/tag/v0.0.6-alpha.14"}>alpha.14 release</a>
        preserves existing CLI behavior and adds nested destructuring diagnostic
        improvements, live editor cache quota updates and a restricted checked
        integer ELF64 object emitter for Rust hosts. The fixture suite on this
        page tests Scarp source execution and static verification in Linux CI,
        <strong> not</strong> the Rust embedding emitter, cache eviction,
        parser error span contracts or Windows/macOS release binaries.
        Review <a href="/news/alpha14-patterns-native/">the alpha.14 limits</a>.
      </p>
      <h2 id="alpha13-rust-apis">Alpha.13 Rust embedding API boundaries</h2>
      <p>
        In <a href="/news/alpha13-editor-caches/">alpha.13</a>,
        syntax and semantic cache retention controls, revision eviction and
        workspace-generation-aware static analysis are opt-in Rust features.
        Existing CLI commands and project manifests retain their behavior.
        The website tests shown above run representative source programs and
        project commands. They do <strong>not</strong> certify those Rust
        embedding APIs, asynchronous host integration or all cache budgets.
        See the <a href="/news/alpha13-editor-caches/">alpha.13 overview</a>.
      </p>
      <h2 id="limits">What these results do not prove</h2>
      <ul>
        <li>They do not exercise every language feature or source module.</li>
        <li>They run in Linux CI; separate compiler release packaging covers other platforms.</li>
        <li>They do not test GPU execution, native code generation, or a stable package ecosystem.</li>
        <li>They do not make prerelease syntax, manifests, or APIs stable.</li>
      </ul>
      <p>
        The site's historical documentation and example baseline remains{" "}
        <a href={project.release}>{project.tag}</a>. The separately published{" "}
        <a href={publishedCompiler.release}>{publishedCompiler.tag}</a> has also
        passed these three fixtures. Read <a href="/releases/">the release comparison</a>{" "}
        or <a href="/downloads/">download the version you intend to use</a>.
      </p>
    </Article>
  );
}
