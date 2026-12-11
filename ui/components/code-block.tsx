"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { cn } from "@/lib/utils";

export default function CodeBlock({
  code = "",
  language = "bash",
  className = "",
  reserveSpaceFor = [],
}: {
  code?: string;
  language?: string;
  className?: string;
  reserveSpaceFor?: readonly string[];
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setStatus("idle");
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, [code]);

  async function copy() {
    if (timeout.current) clearTimeout(timeout.current);
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
      timeout.current = setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div
      className={cn("code-block", className)}
      role="region"
      aria-label={`${language} command`}
    >
      <div className="code-toolbar">
        <span className="flex items-center gap-2">
          <Terminal size={14} aria-hidden="true" />
          {language}
        </span>
        <GlassButton
          onClick={copy}
          size="lg"
          material="tinted"
          className="min-w-32 font-sans bg-emerald-900 text-white"
          icon={
            status === "copied" ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )
          }
          iconPosition="start"
          aria-label={status === "copied" ? "Command copied" : "Copy command"}
        >
          {status === "copied" ? "Copied" : "Copy"}
        </GlassButton>
      </div>
      <div className="code-content">
        {reserveSpaceFor.map((candidate) => (
          <span className="code-reserve" aria-hidden="true" key={candidate}>
            {candidate}
          </span>
        ))}
        <pre tabIndex={0}>
          <code>{code}</code>
        </pre>
      </div>
      <span
        className={status === "error" ? "copy-error" : "sr-only"}
        role="status"
      >
        {status === "copied"
          ? "Command copied to clipboard."
          : status === "error"
            ? "Could not copy. Select the command and copy it manually."
            : ""}
      </span>
    </div>
  );
}
