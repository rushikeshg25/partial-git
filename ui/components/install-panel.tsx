"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import CodeBlock from "@/components/code-block";

const commands = {
  curl: "curl -fsSL https://raw.githubusercontent.com/rushikeshg25/partial-git/main/scripts/install.sh | bash",
  wget: "wget -qO- https://raw.githubusercontent.com/rushikeshg25/partial-git/main/scripts/install.sh | bash",
};

const installCommands = Object.values(commands);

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
          highlightClassName="bg-white"
        />
        <span className="install-platform">Linux & macOS</span>
      </div>
      <CodeBlock
        key={method}
        code={commands[method]}
        reserveSpaceFor={installCommands}
      />
      <div className="install-footer">
        <div className="install-links">
          <a
            href="https://github.com/rushikeshg25/partial-git/blob/main/scripts/install.sh"
            target="_blank"
            rel="noreferrer"
          >
            Read script <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <a
            href="https://github.com/rushikeshg25/partial-git/releases"
            target="_blank"
            rel="noreferrer"
          >
            Browse releases <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <p>Windows or manual install: add the binary to your PATH.</p>
      </div>
    </div>
  );
}
