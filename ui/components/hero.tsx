import { ArrowDown, Github } from "lucide-react";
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
        <h1 id="hero-heading">
          Files, without
          <br />
          the clone.
        </h1>
        <div className="hero-intro">
          <p className="hero-description">
            Download just the files or folders you need from GitHub, without
            cloning the whole repository.
          </p>
          <div className="hero-actions">
            <GlassButton
              asChild
              size="lg"
              material="tinted"
              className="bg-emerald-900 text-white"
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
        </div>
      </div>
      <div className="hero-preview">
        <CommandExplorer />
      </div>
    </section>
  );
}
