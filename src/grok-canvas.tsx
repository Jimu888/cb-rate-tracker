// Minimal standalone stand-in for the "grok/canvas" host module used by the Page.
// Provides React hooks, the theme tokens used by this Page, and the Page / Section layout.
import { useState, useEffect, useRef } from "react";
import type { PointerEvent, KeyboardEvent, ChangeEvent, ReactNode } from "react";

export { useState, useEffect, useRef };
export type { PointerEvent, KeyboardEvent, ChangeEvent, ReactNode };

const FONT = '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif';
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const PALETTE = ["#1E9E6A", "#D64F4F", "#C99A2E"];

const light = {
  kind: "light",
  bg: { base: "#fcfcfc", subtle: "#f7f7f7", elevated: "#fcfcfc" },
  text: { primary: "#141414", secondary: "#14141499", tertiary: "#14141466", onColor: "#fcfcfc", success: "#009957", danger: "#c21d2e" },
  border: { subtle: "#1414140d", default: "#14141426", strong: "#1414144d" },
  dataviz: { categorical: PALETTE, other: "#777777", negative: "#FF263C" },
  font: { family: FONT, mono: MONO },
  weight: { regular: 400, medium: 500 },
};
const dark = {
  kind: "dark",
  bg: { base: "#070707", subtle: "#111111", elevated: "#181818" },
  text: { primary: "#fcfcfc", secondary: "#fcfcfc99", tertiary: "#fcfcfc66", onColor: "#fcfcfc", success: "#38d591", danger: "#ff5667" },
  border: { subtle: "#fcfcfc0d", default: "#fcfcfc26", strong: "#fcfcfc4d" },
  dataviz: { categorical: PALETTE, other: "#777777", negative: "#FF263C" },
  font: { family: FONT, mono: MONO },
  weight: { regular: 400, medium: 500 },
};

function prefersDark() {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function useGrokTheme() {
  const [isDark, setIsDark] = useState(prefersDark);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => setIsDark(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return isDark ? dark : light;
}

export function Page({ title, summary, children }: { title?: string; width?: string; lang?: string; palette?: string[]; summary?: string; children?: ReactNode }) {
  const t = useGrokTheme();
  return (
    <div lang="zh-Hans" style={{ maxWidth: 1280, margin: "0px auto", fontFamily: FONT, color: t.text.primary, overflowWrap: "anywhere" }}>
      {title && <h1 style={{ margin: 0, fontFamily: FONT, fontSize: 30, lineHeight: "36px", letterSpacing: "-0.4px", fontWeight: 600, color: t.text.primary }}>{title}</h1>}
      {summary && <p style={{ margin: "20px 0px 0px", fontFamily: FONT, fontSize: 16, lineHeight: "24px", letterSpacing: "0.1px", fontWeight: 400, color: t.text.primary }}>{summary}</p>}
      <div style={{ marginTop: 32 }}>{children}</div>
    </div>
  );
}

export function Section({ heading, children }: { heading?: string; children?: ReactNode }) {
  const t = useGrokTheme();
  return (
    <div style={{ marginTop: 40 }}>
      <section id={heading}>
        {heading && <h2 style={{ margin: 0, fontFamily: FONT, fontSize: 24, lineHeight: "30px", letterSpacing: "-0.25px", fontWeight: 600, color: t.text.primary }}>{heading}</h2>}
        <div style={{ marginTop: 12 }}>{children}</div>
      </section>
    </div>
  );
}
