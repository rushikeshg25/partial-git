import {
  ArrowDown,
  ArrowUpRight,
  FileDown,
  Github,
  Terminal,
} from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import Hero from "@/components/hero";
import FeatureGrid from "@/components/feature-grid";
import InstallPanel from "@/components/install-panel";
import CodeBlock from "@/components/code-block";

const repository = "https://github.com/rushikeshg25/partial-git";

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
          pgit<span className="brand-subtitle">/ partial-git</span>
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
          className="bg-slate-700 text-white"
          icon={<ArrowUpRight aria-hidden="true" />}
        >
          <a href={repository} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </GlassButton>
      </header>
      <main>
        <Hero />
        <div className="benefit-strip section-shell">
          <span>
            <Terminal size={16} aria-hidden="true" />
            One command. Only what you need.
          </span>
          <span>
            Files <i>/</i> Directories <i>/</i> Repositories
          </span>
          <a href="#usage">
            Explore the commands
            <ArrowDown size={14} aria-hidden="true" />
          </a>
        </div>
        <section
          className="content-section section-shell"
          id="features"
          aria-labelledby="features-heading"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">01 / LESS BAGGAGE</span>
              <h2 id="features-heading">
                Small tool.
                <br />
                Considered details.
              </h2>
            </div>
            <p>
              Stop cloning entire repositories for a handful of files. Keep the
              part that matters and get back to building.
            </p>
          </div>
          <FeatureGrid />
        </section>
        <section
          className="content-section section-shell install-section"
          id="install"
          aria-labelledby="install-heading"
        >
          <div className="install-copy">
            <span className="eyebrow">02 / GET STARTED</span>
            <h2 id="install-heading">
              Your next command
              <br />
              starts here.
            </h2>
            <p>
              Install pgit once. Then paste a GitHub URL into your terminal
              whenever you need a file or folder.
            </p>
            <div className="install-step">
              <span>1</span>Install the CLI
            </div>
            <div className="install-step">
              <span>2</span>Copy a GitHub URL
            </div>
            <div className="install-step">
              <span>3</span>Run pgit & get your files
            </div>
          </div>
          <InstallPanel />
        </section>
        <section
          className="content-section section-shell"
          id="usage"
          aria-labelledby="usage-heading"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">03 / MAKE IT YOURS</span>
              <h2 id="usage-heading">A URL is all it takes.</h2>
            </div>
            <p>
              Same command. Different scope.
              <br />
              Use the URL of the file, folder, or ref you need.
            </p>
          </div>
          <div className="usage-grid">
            <article>
              <span className="usage-number">01</span>
              <h3>A folder from a bigger project</h3>
              <p>Grab VS Code’s common utilities.</p>
              <CodeBlock code="pgit https://github.com/microsoft/vscode/tree/main/src/vs/base/common" />
            </article>
            <article>
              <span className="usage-number">02</span>
              <h3>One file. Nothing extra.</h3>
              <p>Download React’s package configuration.</p>
              <CodeBlock code="pgit https://github.com/facebook/react/blob/main/package.json" />
            </article>
            <article>
              <span className="usage-number">03</span>
              <h3>The branch you’re working with</h3>
              <p>Fetch Next.js from its canary branch.</p>
              <CodeBlock code="pgit https://github.com/vercel/next.js/tree/canary" />
            </article>
            <article>
              <span className="usage-number">04</span>
              <h3>The whole working tree</h3>
              <p>Get all the files, without the Git history.</p>
              <CodeBlock code="pgit https://github.com/rushikeshg25/partial-git" />
            </article>
          </div>
          <p className="usage-note">
            Refs in URLs use one path segment. Branch names containing slashes
            are not resolved automatically.{" "}
            <a href={`${repository}#usage`} target="_blank" rel="noreferrer">
              Read the usage guide <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </p>
        </section>
        <section
          className="content-section section-shell"
          id="how-it-works"
          aria-labelledby="how-heading"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">04 / UNDER THE HOOD</span>
              <h2 id="how-heading">Straight to the source.</h2>
            </div>
            <a
              className="text-link"
              href={repository}
              target="_blank"
              rel="noreferrer"
            >
              Explore the code <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <ol className="flow-grid">
            {[
              {
                title: "Resolve the URL",
                text: "pgit reads the repository, ref, and path from your GitHub URL.",
              },
              {
                title: "Find your files",
                text: "The GitHub Contents API identifies files and walks the directories you selected.",
              },
              {
                title: "Download in parallel",
                text: "Go workers fetch the files concurrently and preserve their folder structure.",
              },
            ].map((step, i) => (
              <li key={step.title}>
                <span className="flow-number">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <a
            className="demo-link"
            href="https://github.com/user-attachments/assets/d8c7862a-3f07-42ad-af70-3891f4326e4f"
            target="_blank"
            rel="noreferrer"
          >
            <span>
              <Terminal size={18} aria-hidden="true" />
              See the CLI in action
            </span>
            <span>
              Watch the demo <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </a>
        </section>
        <section
          className="closing-section section-shell"
          aria-labelledby="closing-heading"
        >
          <span className="eyebrow">LESS TO DOWNLOAD. MORE TO BUILD.</span>
          <h2 id="closing-heading">
            Take what you need.
            <br />
            <span>Make something of it.</span>
          </h2>
          <div className="hero-actions">
            <GlassButton
              asChild
              size="lg"
              material="tinted"
              className="bg-emerald-300 text-emerald-950"
              icon={<ArrowDown aria-hidden="true" />}
            >
              <a href="#install">Install pgit</a>
            </GlassButton>
            <GlassButton
              asChild
              size="lg"
              icon={<Github aria-hidden="true" />}
              iconPosition="start"
            >
              <a href={repository} target="_blank" rel="noreferrer">
                Star on GitHub
              </a>
            </GlassButton>
          </div>
        </section>
      </main>
      <footer className="site-footer section-shell">
        <a href="#top" className="brand">
          <FileDown size={18} aria-hidden="true" />
          pgit
        </a>
        <p>A little tool for getting on with it.</p>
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
