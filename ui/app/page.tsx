import { ArrowUpRight, FileDown, Github, Terminal } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import Hero from "@/components/hero";
import FeatureGrid from "@/components/feature-grid";
import InstallPanel from "@/components/install-panel";
import CodeBlock from "@/components/code-block";

const repository = "https://github.com/rushikeshg25/partial-git";
const examples = [
  {
    title: "Folder",
    url: "https://github.com/microsoft/vscode/tree/main/src/vs/base/common",
  },
  {
    title: "File",
    url: "https://github.com/facebook/react/blob/main/package.json",
  },
  { title: "Branch", url: "https://github.com/vercel/next.js/tree/canary" },
  { title: "Repository", url: repository },
];

export default function Page() {
  return (
    <div id="top" className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="ambient ambient-top" aria-hidden="true" />
      <header className="site-header section-shell">
        <a href="#top" className="brand" aria-label="pgit home">
          <span className="brand-mark">
            <FileDown size={21} aria-hidden="true" />
          </span>
          pgit
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#usage">Usage</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <GlassButton
          asChild
          size="lg"
          material="tinted"
          className="github-link bg-slate-700 text-white"
        >
          <a href={repository} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
            <Github aria-hidden="true" />
          </a>
        </GlassButton>
      </header>
      <main>
        <Hero />
        <section
          className="content-section section-shell"
          id="features"
          aria-labelledby="features-heading"
        >
          <div className="section-heading">
            <h2 id="features-heading">Features</h2>
          </div>
          <FeatureGrid />
        </section>
        <section
          className="content-section section-shell install-section"
          id="install"
          aria-labelledby="install-heading"
        >
          <h2 id="install-heading">Install pgit</h2>
          <InstallPanel />
        </section>
        <section
          className="content-section section-shell"
          id="usage"
          aria-labelledby="usage-heading"
        >
          <div className="section-heading">
            <h2 id="usage-heading">Usage</h2>
          </div>
          <div className="usage-grid">
            {examples.map(({ title, url }) => (
              <article key={title}>
                <h3>{title}</h3>
                <CodeBlock code={`pgit ${url}`} />
              </article>
            ))}
          </div>
          <p className="usage-note">
            Branch names with slashes aren’t resolved automatically.{" "}
            <a href={`${repository}#usage`} target="_blank" rel="noreferrer">
              Usage guide <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </p>
        </section>
        <section
          className="content-section section-shell"
          id="how-it-works"
          aria-labelledby="how-heading"
        >
          <div className="section-heading">
            <h2 id="how-heading">How it works</h2>
            <a
              className="text-link"
              href={repository}
              target="_blank"
              rel="noreferrer"
            >
              Source code <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <ol className="flow-grid">
            {["Resolve the URL", "Find your files", "Download in parallel"].map(
              (step, i) => (
                <li key={step}>
                  <span className="flow-number">0{i + 1}</span>
                  <h3>{step}</h3>
                </li>
              ),
            )}
          </ol>
          <a
            className="demo-link"
            href="https://github.com/user-attachments/assets/d8c7862a-3f07-42ad-af70-3891f4326e4f"
            target="_blank"
            rel="noreferrer"
          >
            <span>
              <Terminal size={18} aria-hidden="true" />
              Watch the demo
            </span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </section>
      </main>
      <footer className="site-footer section-shell">
        <a href="#top" className="brand">
          <FileDown size={18} aria-hidden="true" />
          pgit
        </a>
        <nav aria-label="Footer navigation">
          <a href={`${repository}#readme`} target="_blank" rel="noreferrer">
            Documentation
          </a>
          <a href={`${repository}/releases`} target="_blank" rel="noreferrer">
            Releases
          </a>
          <a href={repository} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </nav>
      </footer>
    </div>
  );
}
