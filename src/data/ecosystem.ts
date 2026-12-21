/**
 * Manually reviewed links and release facts, not a real-time GitHub status feed.
 * Recheck the linked repositories before updating this public snapshot.
 */
import { project } from "./project.ts";
import { publishedCompiler } from "./releases.ts";

export const ecosystemReviewedOn = "2026-12-21";

export interface EcosystemProject {
  id: string;
  name: string;
  category: string;
  status: string;
  version: string | null;
  summary: string;
  limitation: string;
  website: string;
  source: string;
  evidence: string;
}

export const ecosystemProjects = [
  {
    id: "compiler",
    name: "Scarp compiler",
    category: "Language foundation",
    status: "Experimental prerelease",
    version: publishedCompiler.tag,
    summary: "The official Rust interpreter, language implementation, CLI, and release source.",
    limitation: "Ordinary scarp exec remains interpreter-backed. This website pins a reviewed compiler release for its examples; check the upstream release archive for newer capabilities and their limits.",
    website: `${project.repo}/releases`,
    source: project.repo,
    evidence: publishedCompiler.release,
  },
  {
    id: "docs",
    name: "Scarp Docs",
    category: "Reference & guides",
    status: "Actively developed",
    version: null,
    summary: "Installation, language explanations, tooling reference, and guides in English and Hindi.",
    limitation: "Some examples are pinned to earlier compiler versions; check each page's compatibility notes.",
    website: "https://scarp-lang.github.io/scarp-docs/",
    source: "https://github.com/scarp-lang/scarp-docs",
    evidence: "https://github.com/scarp-lang/scarp-docs/blob/main/README.md",
  },
  {
    id: "playground",
    name: "Scarp Playground",
    category: "Try in the browser",
    status: "Experimental alpha",
    version: "v0.0.2",
    summary: "Monaco-based browser editor that runs a pinned Scarp interpreter via Rust/WebAssembly.",
    limitation: "Experimental browser execution only; native compilation and server-side execution are not offered.",
    website: "https://scarp-lang.github.io/scarp-playground/",
    source: "https://github.com/scarp-lang/scarp-playground",
    evidence: "https://github.com/scarp-lang/scarp-playground/releases/tag/v0.0.2",
  },
  {
    id: "examples",
    name: "Scarp by Example",
    category: "Hands-on learning",
    status: "Early prerelease",
    version: "v0.1.0-alpha.5",
    summary: "Browsable lessons with runnable .srp source, expected output, and bilingual explanations.",
    limitation: "Lessons are pinned to a separately checked Scarp compiler source revision; examples do not execute inside this site's browser.",
    website: "https://scarp-lang.github.io/scarp-by-example/",
    source: "https://github.com/scarp-lang/scarp-by-example",
    evidence: "https://github.com/scarp-lang/scarp-by-example/releases/tag/v0.1.0-alpha.5",
  },
  {
    id: "vscode",
    name: "Scarp for VS Code",
    category: "Editor tooling",
    status: "Experimental prerelease",
    version: "v0.1.6",
    summary: "Syntax highlighting and commands for running and verifying Scarp files with the official compiler.",
    limitation: "Requires a compatible, separately installed Scarp compiler. Workspace commands must be explicitly requested; source is not run automatically.",
    website: "https://scarp-lang.github.io/scarp-vscode/",
    source: "https://github.com/scarp-lang/scarp-vscode",
    evidence: "https://github.com/scarp-lang/scarp-vscode/releases/tag/v0.1.6",
  },
  {
    id: "studio",
    name: "Scarp Studio",
    category: "Desktop editor",
    status: "Experimental Windows x64 prerelease",
    version: "v0.0.2-alpha.1",
    summary: "Official Scarp-focused desktop IDE with a project explorer and explicit compiler actions.",
    limitation: "The reviewed Windows x64 binaries are unsigned. Requires Windows 11, WebView2, and a separately installed Scarp compiler for execution.",
    website: "https://github.com/scarp-lang/scarp-studio/releases",
    source: "https://github.com/scarp-lang/scarp-studio",
    evidence: "https://github.com/scarp-lang/scarp-studio/releases/tag/v0.0.2-alpha.1",
  },
] as const satisfies readonly EcosystemProject[];
