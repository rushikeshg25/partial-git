"use client";

import { useState } from "react";
import { ArrowDownToLine, FileCode2, Folder, GitBranch } from "lucide-react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import CodeBlock from "@/components/code-block";

const examples = {
  directory: {
    label: "Folder",
    url: "https://github.com/facebook/react/tree/main/packages/react/src",
    selected: "src/",
  },
  file: {
    label: "File",
    url: "https://github.com/facebook/react/blob/main/package.json",
    selected: "package.json",
  },
  repository: {
    label: "Repository",
    url: "https://github.com/facebook/react",
    selected: "all",
  },
};
type Example = keyof typeof examples;
const exampleCommands = Object.values(examples).map(({ url }) => `pgit ${url}`);

export default function CommandExplorer() {
  const [selected, setSelected] = useState<Example>("directory");
  const example = examples[selected];
  return (
    <div className="explorer dark">
      <div className="explorer-controls">
        <div className="repo-heading">
          <span>
            <Folder size={16} aria-hidden="true" /> facebook /{" "}
            <strong>react</strong>
          </span>
          <span>
            <GitBranch size={13} aria-hidden="true" /> main
          </span>
        </div>
        <GlassTabs
          aria-label="Download example"
          value={selected}
          onValueChange={setSelected}
          size="lg"
          options={Object.entries(examples).map(([value, item]) => ({
            value: value as Example,
            label: value === "repository" ? "Repo" : item.label,
            "aria-label": item.label,
          }))}
          highlightClassName="bg-emerald-800"
        />
      </div>
      <div className="repo-preview">
        <ul
          className="file-tree"
          aria-label="Illustrative repository selection"
        >
          {[
            { label: ".github/", depth: 0 },
            { label: "packages/", depth: 0 },
            { label: "react/", depth: 1 },
            { label: "src/", depth: 2 },
            { label: "package.json", depth: 0 },
            { label: "README.md", depth: 0 },
          ].map((file) => {
            const active =
              example.selected === "all" || example.selected === file.label;
            return (
              <li
                key={file.label}
                className={active ? "selected" : ""}
                style={{ marginLeft: file.depth * 20 }}
              >
                {file.label.endsWith("/") ? (
                  <Folder size={15} aria-hidden="true" />
                ) : (
                  <FileCode2 size={15} aria-hidden="true" />
                )}
                <span>{file.label}</span>
                {active && (
                  <ArrowDownToLine
                    size={14}
                    aria-label="Included in download"
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="explorer-command">
        <GlassCard
          material="tinted"
          className="download-card rounded-2xl bg-emerald-950 text-emerald-50"
        >
          <CodeBlock
            key={selected}
            code={`pgit ${example.url}`}
            reserveSpaceFor={exampleCommands}
          />
        </GlassCard>
        <p className="sr-only" aria-live="polite">
          {example.label} download command
        </p>
      </div>
    </div>
  );
}
