"use client";

import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import CodeBlock from "@/components/code-block";

const commands = {
  curl: "curl -fsSL https://raw.githubusercontent.com/rushikeshg25/partial-git/main/scripts/install.sh | bash",
  wget: "wget -qO- https://raw.githubusercontent.com/rushikeshg25/partial-git/main/scripts/install.sh | bash",
};

export default function InstallPanel() {
  const [method, setMethod] = useState<keyof typeof commands>("curl");
  return (
    <div className="install-panel">
      <div className="install-toolbar">
        <GlassTabs
          aria-label="Installation method"
          value={method}
          onValueChange={setMethod}
          size="lg"
          options={[
            { value: "curl", label: "curl" },
            { value: "wget", label: "wget" },
          ]}
          highlightClassName="bg-emerald-800"
        />
        <span className="install-platform">Linux & macOS</span>
      </div>
      <CodeBlock key={method} code={commands[method]} />
      <div className="install-details">
        <span>
          <Check size={15} aria-hidden="true" />
          Installs the latest release
        </span>
        <a
          href="https://github.com/rushikeshg25/partial-git/blob/main/scripts/install.sh"
          target="_blank"
          rel="noreferrer"
        >
          Read the script
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <div className="manual-install">
        <p>
          <strong>On Windows, or prefer a manual install?</strong>
          <br />
          Download your platform’s binary, then add it to your PATH.
        </p>
        <a
          href="https://github.com/rushikeshg25/partial-git/releases"
          target="_blank"
          rel="noreferrer"
        >
          Browse releases <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
