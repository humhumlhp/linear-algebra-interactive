"use client";

import katex from "katex";
import { Fragment, memo, useMemo, type ReactNode } from "react";

function render(tex: string, displayMode: boolean): string {
  return katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: "ignore",
    trust: false,
    macros: {
      "\\R": "\\mathbb{R}",
      "\\v": "\\mathbf{#1}",
      "\\proj": "\\operatorname{proj}",
      "\\norm": "\\left\\lVert #1 \\right\\rVert",
    },
  });
}

/** Inline (or display) KaTeX. */
export const Tex = memo(function Tex({ children, display = false, className }: { children: string; display?: boolean; className?: string }) {
  const html = useMemo(() => render(children, display), [children, display]);
  // Always a <span> (block-level for display math) so it can live inside <p> without invalid nesting.
  const cls = display ? `block ${className ?? ""}` : className;
  return <span className={cls} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Shorthand for inline math. */
export function M({ children }: { children: string }) {
  return <Tex>{children}</Tex>;
}

/** Shorthand for display math. */
export function D({ children, className }: { children: string; className?: string }) {
  return <Tex display className={className}>{children}</Tex>;
}

type Token = { kind: "text" | "math" | "display" | "bold" | "italic" | "code"; value: string };

const TOKEN_RE = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$|\*\*[^*]+?\*\*|\*[^*\s][^*]*?\*|`[^`]+?`)/g;

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  for (const m of src.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ kind: "text", value: src.slice(last, idx) });
    const t = m[0];
    if (t.startsWith("$$")) out.push({ kind: "display", value: t.slice(2, -2) });
    else if (t.startsWith("$")) out.push({ kind: "math", value: t.slice(1, -1) });
    else if (t.startsWith("**")) out.push({ kind: "bold", value: t.slice(2, -2) });
    else if (t.startsWith("`")) out.push({ kind: "code", value: t.slice(1, -1) });
    else out.push({ kind: "italic", value: t.slice(1, -1) });
    last = idx + t.length;
  }
  if (last < src.length) out.push({ kind: "text", value: src.slice(last) });
  return out;
}

/** Render a single line of mini-markdown: `$inline$`, `$$display$$`, `**bold**`, `*italic*`, `` `code` ``. */
export function Inline({ children }: { children: string }): ReactNode {
  const tokens = tokenize(children);
  return (
    <>
      {tokens.map((t, i) => {
        switch (t.kind) {
          case "math":
            return <Tex key={i}>{t.value}</Tex>;
          case "display":
            return <Tex key={i} display>{t.value}</Tex>;
          case "bold":
            return (
              <strong key={i}>
                <Inline>{t.value}</Inline>
              </strong>
            );
          case "italic":
            return (
              <em key={i}>
                <Inline>{t.value}</Inline>
              </em>
            );
          case "code":
            return (
              <code key={i} className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[0.85em] dark:bg-slate-800">
                {t.value}
              </code>
            );
          default:
            return <Fragment key={i}>{t.value}</Fragment>;
        }
      })}
    </>
  );
}

/**
 * Mini-markdown block renderer used for the textbook prose. Paragraphs are separated by
 * blank lines; lines starting with "- " form bullet lists and "1. " numbered lists; a
 * paragraph consisting solely of `$$...$$` renders as display math.
 */
export function Md({ children, className }: { children: string; className?: string }) {
  const blocks = useMemo(() => children.trim().split(/\n\s*\n/), [children]);
  return (
    <div className={className ?? "prose-lecture"}>
      {blocks.map((block, i) => {
        const lines = block.split("\n").map((l) => l.trim());
        if (lines.every((l) => /^- /.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline>{l.slice(2)}</Inline>
                </li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol key={i}>
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline>{l.replace(/^\d+\.\s/, "")}</Inline>
                </li>
              ))}
            </ol>
          );
        }
        const text = lines.join(" ");
        if (/^\$\$[\s\S]*\$\$$/.test(text) && text.indexOf("$$", 2) === text.length - 2) {
          return <Tex key={i} display>{text.slice(2, -2)}</Tex>;
        }
        return (
          <p key={i}>
            <Inline>{text}</Inline>
          </p>
        );
      })}
    </div>
  );
}
