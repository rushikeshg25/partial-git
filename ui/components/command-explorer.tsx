"use client";

import { useState } from "react";
import { ArrowDownToLine, FileCode2, Folder, GitBranch } from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import CodeBlock from "@/components/code-block";

const examples = {
  directory: {
    label: "Folder",
    url: "https://github.com/facebook/react/tree/main/packages/react/src",
    description:
      "Just the source folder. Leave the rest of the repository behind.",
    selected: "src/",
  },
  file: {
    label: "File",
    url: "https://github.com/facebook/react/blob/main/package.json",
    description: "One configuration file. No checkout, no extra directories.",
    selected: "package.json",
  },
  repository: {
    label: "Repository",
    url: "https://github.com/facebook/react",
    description: "The whole repository, without the Git history.",
    selected: "all",
  },
};
type Example = keyof typeof examples;

export default function CommandExplorer() {
  const [selected, setSelected] = useState<Example>("directory");
  const example = examples[selected];
  return (
    <div className="explorer">
      <div className="explorer-titlebar">
        <span className="window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>your next download</span>
        <span className="preview-label">PREVIEW</span>
      </div>
      <div className="explorer-controls">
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
        <div className="repo-heading">
          <span>
            <Folder size={16} aria-hidden="true" /> facebook /{" "}
            <strong>react</strong>
          </span>
          <span>
            <GitBranch size={13} aria-hidden="true" /> main
          </span>
        </div>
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
        <CodeBlock key={selected} code={`pgit ${example.url}`} />
        <p aria-live="polite">{example.description}</p>
      </div>
      <div className="explorer-footer">
        <span>
          <span className="status-dot" />
          Only what you choose
        </span>
        <span>No .git directory</span>
      </div>
    </div>
  );
}
