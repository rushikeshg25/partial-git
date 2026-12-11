import {
  FolderTree,
  GitBranch,
  HardDrive,
  LockKeyhole,
  Timer,
  Zap,
} from "lucide-react";

const features = [
  { icon: FolderTree, title: "Selective downloads" },
  { icon: Zap, title: "Parallel downloads" },
  { icon: HardDrive, title: "No Git history" },
  { icon: GitBranch, title: "Branches & commits" },
  { icon: LockKeyhole, title: "Private repositories" },
  { icon: Timer, title: "60-second timeout" },
];

export default function FeatureGrid() {
  return (
    <div className="feature-grid">
      {features.map(({ icon: Icon, title }) => (
        <article className="feature" key={title}>
          <Icon size={23} aria-hidden="true" />
          <h3>{title}</h3>
        </article>
      ))}
    </div>
  );
}
