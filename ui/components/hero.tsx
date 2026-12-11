import { ArrowDown, ArrowUpRight, Github } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import CommandExplorer from "@/components/command-explorer";

export default function Hero() {
  return (
    <section
      className="hero section-shell"
      aria-labelledby="hero-heading"
      id="main-content"
      tabIndex={-1}
    >
      <div className="hero-copy">
        <a
          className="release-link"
          href="https://github.com/rushikeshg25/partial-git/releases"
          target="_blank"
          rel="noreferrer"
        >
          <span className="status-dot" />
          Open source. Built with Go.
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <h1 id="hero-heading">
          A little less clone.
          <br />
          <span>A lot more focus.</span>
        </h1>
        <p className="hero-description">
          The file you need. The folder you want.
          <br className="hidden sm:block" /> Download just enough of any GitHub
          repo.
          <br className="hidden sm:block" /> Leave the history behind.
        </p>
        <div className="hero-actions">
          <GlassButton
            asChild
            size="lg"
            material="tinted"
            className="bg-emerald-300 text-emerald-950"
            icon={<ArrowDown aria-hidden="true" />}
          >
            <a href="#install">Get pgit</a>
          </GlassButton>
          <GlassButton
            asChild
            size="lg"
            icon={<Github aria-hidden="true" />}
            iconPosition="start"
          >
            <a
              href="https://github.com/rushikeshg25/partial-git"
              target="_blank"
              rel="noreferrer"
            >
              View source
            </a>
          </GlassButton>
        </div>
        <p className="platform-note">
          Linux <span>·</span> macOS <span>·</span> Windows{" "}
          <span className="platform-divider">/</span> One small CLI.
        </p>
      </div>
      <div className="hero-preview">
        <div className="preview-orbit" aria-hidden="true" />
        <CommandExplorer />
      </div>
    </section>
  );
}
