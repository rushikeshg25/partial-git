import {
  FolderTree,
  GitBranch,
  HardDrive,
  LockKeyhole,
  Timer,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: FolderTree,
    title: "Pick your scope",
    desc: "A single file, a nested directory, or an entire repository. You choose how much comes along.",
    tag: "SELECTIVE BY DEFAULT",
  },
  {
    icon: Zap,
    title: "More files. In parallel.",
    desc: "Concurrent downloads powered by Go goroutines, with bounded workers to keep things under control.",
    tag: "BUILT WITH GO",
  },
  {
    icon: HardDrive,
    title: "Skip the history",
    desc: "Get the working files without a .git directory. A clean starting point for whatever comes next.",
    tag: "JUST THE FILES",
  },
  {
    icon: GitBranch,
    title: "Choose your ref",
    desc: "Download from a branch or commit by using its GitHub URL. Work from the version you need.",
    tag: "BRANCHES & COMMITS",
  },
  {
    icon: LockKeyhole,
    title: "Bring your own access",
    desc: "Use a GitHub token for private repositories and higher API rate limits.",
    tag: "PRIVATE REPOS, TOO",
  },
  {
    icon: Timer,
    title: "No endless waiting",
    desc: "A 60-second timeout and cancellation support keep interrupted downloads from hanging around.",
    tag: "TIMEOUTS INCLUDED",
  },
];

export default function FeatureGrid() {
  return (
    <div className="feature-grid">
      {features.map(({ icon: Icon, title, desc, tag }, index) => (
        <article className="feature" key={title}>
          <div className="feature-top">
            <Icon size={23} aria-hidden="true" />
            <span>0{index + 1}</span>
          </div>
          <h3>{title}</h3>
          <p>{desc}</p>
          <span className="feature-tag">{tag}</span>
        </article>
      ))}
    </div>
  );
}
