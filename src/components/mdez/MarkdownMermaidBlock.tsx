"use client";

import Image from "next/image";
import React, { useEffect, useId, useState } from "react";

import { MarkdownCodeBlock } from "@/components/mdez/MarkdownCodeBlock";
import { useTheme } from "@/components/mdez/ThemeProvider";
import type { ResolvedTheme } from "@/lib/theme";

type Diagram = {
  src: string;
  width: number;
  height: number;
  title: string;
  description: string;
};

type RenderResult = {
  source: string;
  theme: ResolvedTheme;
  diagram: Diagram | null;
};

// Mermaid's site configuration is shared. Keep initialization and rendering in the same queued job.
let renderQueue = Promise.resolve();

async function renderDiagram(id: string, source: string, theme: ResolvedTheme): Promise<Diagram> {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    suppressErrorRendering: true,
    theme: theme === "dark" ? "dark" : "default",
    secure: [
      "secure", "securityLevel", "startOnLoad", "maxTextSize", "suppressErrorRendering", "maxEdges",
      "logLevel", "dompurifyConfig", "themeCSS", "themeVariables"
    ]
  });

  const host = document.createElement("div");
  host.style.cssText = "position: fixed; visibility: hidden; pointer-events: none;";
  document.body.append(host);
  let svg: string;
  try {
    ({ svg } = await mermaid.render(id, source, host));
  } finally {
    host.remove();
  }

  const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
  const [, , width, height] = (root.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
  if (root.localName !== "svg" || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("Invalid Mermaid SVG dimensions");
  }

  // An SVG loaded as an image cannot execute scripts or load external resources.
  return {
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    width: Math.ceil(width),
    height: Math.ceil(height),
    title: root.querySelector("title")?.textContent?.trim() || "Mermaid diagram",
    description: root.querySelector("desc")?.textContent?.trim() ?? ""
  };
}

export function MarkdownMermaidBlock({ source }: { source: string }) {
  const id = `mdez-mermaid-${useId().replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  const { resolvedTheme } = useTheme();
  const [result, setResult] = useState<RenderResult>();
  const current = result?.source === source && result.theme === resolvedTheme ? result : undefined;

  useEffect(() => {
    let active = true;
    renderQueue = renderQueue.then(async () => {
      if (!active) return;

      let diagram: Diagram | null = null;
      try {
        diagram = await renderDiagram(id, source, resolvedTheme);
      } catch {
        // Keep invalid source available without exposing parser diagnostics in the reader.
      }
      if (active) setResult({ source, theme: resolvedTheme, diagram });
    });

    return () => { active = false; };
  }, [id, source, resolvedTheme]);

  if (!current) return <p className="markdown-mermaid-status" role="status">Rendering Mermaid diagram…</p>;

  const sourceBlock = <MarkdownCodeBlock><code className="language-mermaid">{`${source}\n`}</code></MarkdownCodeBlock>;
  const { diagram } = current;
  if (!diagram) {
    return (
      <div className="markdown-mermaid-error">
        <p className="markdown-mermaid-status" role="status">Could not render Mermaid diagram.</p>
        {sourceBlock}
      </div>
    );
  }

  return (
    <figure className="markdown-mermaid">
      <div className="markdown-mermaid-image" tabIndex={0} role="group" aria-label="Diagram preview">
        <Image
          alt={diagram.title}
          aria-describedby={diagram.description ? `${id}-description` : undefined}
          src={diagram.src}
          width={diagram.width}
          height={diagram.height}
          unoptimized
          onError={() => setResult({ source, theme: resolvedTheme, diagram: null })}
        />
      </div>
      {diagram.description ? <p id={`${id}-description`} className="sr-only">{diagram.description}</p> : null}
      <details className="markdown-mermaid-source">
        <summary>Diagram source</summary>
        {sourceBlock}
      </details>
    </figure>
  );
}
