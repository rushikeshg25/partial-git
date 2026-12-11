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
          A little less clone.
          <br />
          <span>A lot more focus.</span>
        </h1>
        <p className="hero-description">
          Download GitHub files, folders, or repos without the history.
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
      </div>
      <div className="hero-preview">
        <div className="preview-orbit" aria-hidden="true" />
        <CommandExplorer />
      </div>
    </section>
  );
}
