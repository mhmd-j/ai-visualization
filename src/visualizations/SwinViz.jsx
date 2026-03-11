import { useState, useEffect, useRef } from "react";

// ── Palette ──────────────────────────────────────────────────────────────────
const C = {
  bg:      "#0d0b08",
  surface: "#141210",
  card:    "#1a1714",
  border:  "#2a2520",
  amber:   "#e8a030",
  amber2:  "#f5c060",
  rust:    "#d45f2e",
  teal:    "#2ec4b6",
  sage:    "#7ec99a",
  rose:    "#e86c7a",
  text:    "#ede8e0",
  muted:   "#7a6f62",
  dim:     "#3a332a",
};

// ── W-MSA grid painter ────────────────────────────────────────────────────────
const GRID = 8; // 8×8 feature map for visualization
const WIN  = 4; // window size 4×4

function cellWindow(r, c, shift = 0) {
  const wr = Math.floor(((r + shift) % GRID) / WIN);
  const wc = Math.floor(((c + shift) % GRID) / WIN);
  return wr * (GRID / WIN) + wc;
}

const WIN_COLORS = [C.amber, C.rust, C.teal, C.sage];

function FeatureGrid({ shift, label, hovered, setHovered, showAttn }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ fontSize: 10, color: C.muted, letterSpacing: 3, textTransform: "uppercase" }}>{label}</div>
      <div style={{
        display: "grid",
        gridTemplateColumns: `repeat(${GRID}, 1fr)`,
        gap: 2,
        padding: 8,
        background: C.surface,
        borderRadius: 8,
        border: `1px solid ${C.border}`,
      }}>
        {Array.from({ length: GRID * GRID }, (_, i) => {
          const r = Math.floor(i / GRID), c = i % GRID;
          const winId = cellWindow(r, c, shift);
          const color = WIN_COLORS[winId % 4];
          const isHov = hovered !== null && cellWindow(Math.floor(hovered / GRID), hovered % GRID, shift) === winId;
          const isSelf = hovered === i;
          return (
            <div
              key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{
                width: 22, height: 22,
                background: isSelf ? "#fff" : isHov ? `${color}88` : `${color}28`,
                borderRadius: 3,
                border: `1.5px solid ${isHov || isSelf ? color : color + "44"}`,
                transition: "all 0.2s",
                cursor: "pointer",
                transform: isSelf ? "scale(1.2)" : "scale(1)",
                boxShadow: isSelf ? `0 0 10px ${color}` : "none",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 7, color: isSelf ? "#000" : color,
                fontWeight: 800, fontFamily: "monospace",
              }}
            >
              {isSelf ? "Q" : isHov && showAttn ? "·" : ""}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {WIN_COLORS.map((col, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 3 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: col }} />
            <span style={{ fontSize: 9, color: C.muted, fontFamily: "monospace" }}>W{i}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Patch Merging ─────────────────────────────────────────────────────────────
function PatchMergingViz({ stage }) {
  const sizes = [8, 4, 2, 1];
  const dims  = [96, 192, 384, 768];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {sizes.map((sz, i) => {
        const isActive = i <= stage;
        const isCurrent = i === stage;
        return (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12,
            opacity: isActive ? 1 : 0.25,
            transition: "opacity 0.4s",
          }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: `repeat(${sz}, 1fr)`,
              gap: 1.5,
              width: 64, height: 64,
              padding: 2,
              background: isCurrent ? `${C.amber}18` : C.surface,
              borderRadius: 6,
              border: `1.5px solid ${isCurrent ? C.amber : C.border}`,
              boxSizing: "border-box",
              transition: "all 0.4s",
            }}>
              {Array.from({ length: sz * sz }, (_, j) => (
                <div key={j} style={{
                  background: isCurrent
                    ? `${WIN_COLORS[j % 4]}${isCurrent ? "cc" : "44"}`
                    : `${C.amber}44`,
                  borderRadius: 1,
                  transition: "background 0.4s",
                }} />
              ))}
            </div>
            <div>
              <div style={{ fontSize: 12, color: isCurrent ? C.amber : C.muted, fontWeight: 700, fontFamily: "monospace" }}>
                Stage {i + 1}
              </div>
              <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>
                {sz}×{sz} tokens · C={dims[i]}
              </div>
              {i < sizes.length - 1 && (
                <div style={{ fontSize: 9, color: C.dim, fontFamily: "monospace", marginTop: 2 }}>
                  ↓ 2× patch merge
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Shifted Window comparison ─────────────────────────────────────────────────
function ShiftCompare() {
  const [hov, setHov] = useState(null);
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setFrame(f => (f + 1) % 2), 1400);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
      <FeatureGrid shift={0} label="W-MSA (no shift)" hovered={hov} setHovered={setHov} showAttn />
      <FeatureGrid shift={WIN / 2} label={`SW-MSA (shift=${WIN / 2})`} hovered={hov} setHovered={setHov} showAttn />
    </div>
  );
}

// ── Swin Block diagram ────────────────────────────────────────────────────────
function SwinBlock({ active, shifted }) {
  const rows = [
    { label: "LayerNorm", color: C.sage,  active: true },
    { label: shifted ? "SW-MSA  (shifted window)" : "W-MSA  (window attention)", color: shifted ? C.rose : C.amber, active: true },
    { label: "+ Residual skip", color: C.muted, active: true },
    { label: "LayerNorm", color: C.sage,  active: true },
    { label: "MLP (FFN)  ×2 hidden", color: C.teal,  active: true },
    { label: "+ Residual skip", color: C.muted, active: true },
  ];
  return (
    <div style={{
      border: `1.5px solid ${shifted ? C.rose + "66" : C.amber + "55"}`,
      borderRadius: 10,
      padding: "12px 14px",
      background: shifted ? `${C.rose}08` : `${C.amber}08`,
      display: "flex", flexDirection: "column", gap: 5,
      opacity: active ? 1 : 0.3,
      transition: "all 0.4s",
      minWidth: 200,
    }}>
      <div style={{ fontSize: 9, letterSpacing: 2, color: shifted ? C.rose : C.amber, fontFamily: "monospace", textTransform: "uppercase", marginBottom: 2 }}>
        {shifted ? "Swin Block B (SW-MSA)" : "Swin Block A (W-MSA)"}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{
          padding: "5px 10px",
          background: `${r.color}18`,
          border: `1px solid ${r.color}44`,
          borderRadius: 5,
          fontSize: 10.5,
          color: r.color,
          fontFamily: "monospace",
        }}>{r.label}</div>
      ))}
    </div>
  );
}

// ── Relative Position Bias viz ────────────────────────────────────────────────
function RelPosBias() {
  const size = WIN; // 4×4 window
  const [sel, setSel] = useState(5);
  const bias = (r1, c1, r2, c2) => {
    const dr = r1 - r2, dc = c1 - c2;
    return Math.exp(-(dr * dr + dc * dc) / 3);
  };
  const r1 = Math.floor(sel / size), c1 = sel % size;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", letterSpacing: 2, textTransform: "uppercase" }}>
        Relative Position Bias
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        {/* Query selector */}
        <div>
          <div style={{ fontSize: 9, color: C.muted, fontFamily: "monospace", marginBottom: 4 }}>Select query token</div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${size}, 1fr)`, gap: 3 }}>
            {Array.from({ length: size * size }, (_, i) => (
              <div key={i}
                onClick={() => setSel(i)}
                style={{
                  width: 26, height: 26, borderRadius: 4,
                  background: i === sel ? C.amber : `${C.amber}22`,
                  border: `1.5px solid ${i === sel ? C.amber : C.border}`,
                  cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 9, color: i === sel ? "#000" : C.amber,
                  fontWeight: 800, fontFamily: "monospace",
                  transition: "all 0.2s",
                }}
              >{i === sel ? "Q" : ""}</div>
            ))}
          </div>
        </div>
        {/* Bias heatmap */}
        <div>
          <div style={{ fontSize: 9, color: C.muted, fontFamily: "monospace", marginBottom: 4 }}>Attention bias heatmap</div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${size}, 1fr)`, gap: 3 }}>
            {Array.from({ length: size * size }, (_, i) => {
              const r2 = Math.floor(i / size), c2 = i % size;
              const b = bias(r1, c1, r2, c2);
              return (
                <div key={i} style={{
                  width: 26, height: 26, borderRadius: 4,
                  background: i === sel
                    ? C.amber
                    : `rgba(232,160,48,${(b * 0.9).toFixed(2)})`,
                  border: `1px solid ${C.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 8, color: b > 0.5 ? "#000" : C.amber,
                  fontFamily: "monospace", fontWeight: 700,
                  transition: "all 0.3s",
                }}>
                  {b > 0.65 ? "●" : b > 0.3 ? "·" : ""}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 9, color: C.muted, fontFamily: "monospace", maxWidth: 280, lineHeight: 1.6 }}>
        Closer tokens get higher bias → model learns spatial priors without absolute positions.
      </div>
    </div>
  );
}

// ── Architecture Overview ─────────────────────────────────────────────────────
function ArchOverview({ stage }) {
  const stages = [
    { label: "Patch Partition\n+ Linear Embed", tokens: "56×56", C: "C=96",  color: C.teal },
    { label: "Stage 1\n2× Swin Blocks", tokens: "56×56", C: "C=96",  color: C.sage  },
    { label: "Patch Merging\n+ Stage 2",    tokens: "28×28", C: "C=192", color: C.amber },
    { label: "Patch Merging\n+ Stage 3",    tokens: "14×14", C: "C=384", color: C.rust  },
    { label: "Patch Merging\n+ Stage 4",    tokens: "7×7",   C: "C=768", color: C.rose  },
    { label: "Global Avg Pool\n→ Head",      tokens: "1×1",   C: "class", color: C.amber2 },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "stretch" }}>
      {stages.map((s, i) => {
        const isActive = i <= stage;
        const isCur = i === stage;
        return (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "8px 14px",
            background: isCur ? `${s.color}18` : isActive ? `${s.color}08` : "transparent",
            border: `1.5px solid ${isCur ? s.color : isActive ? s.color + "44" : C.border}`,
            borderRadius: 8,
            opacity: isActive ? 1 : 0.3,
            transition: "all 0.4s",
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: "50%",
              background: isCur ? s.color : isActive ? s.color + "99" : C.dim,
              flexShrink: 0,
              boxShadow: isCur ? `0 0 8px ${s.color}` : "none",
            }} />
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 11, color: isCur ? s.color : C.text, fontFamily: "monospace", whiteSpace: "pre" }}>
                {s.label.replace("\n", " · ")}
              </span>
            </div>
            <div style={{ fontSize: 10, color: C.muted, fontFamily: "monospace", textAlign: "right" }}>
              {s.tokens}<br />{s.C}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview",  label: "Architecture" },
  { id: "window",    label: "Window Attn" },
  { id: "shift",     label: "Shifted Windows" },
  { id: "merge",     label: "Patch Merging" },
  { id: "block",     label: "Swin Block" },
  { id: "posbias",   label: "Pos Bias" },
  { id: "compare",   label: "ViT vs Swin" },
];

export default function SwinViz() {
  const [tab, setTab]     = useState("overview");
  const [stage, setStage] = useState(0);
  const [hov, setHov]     = useState(null);

  // Auto-advance stage for overview & merge
  useEffect(() => {
    if (tab === "overview" || tab === "merge") {
      const t = setInterval(() => setStage(s => (s + 1) % 6), 1200);
      return () => clearInterval(t);
    }
    setStage(0);
  }, [tab]);

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      color: C.text,
      fontFamily: "'Georgia', serif",
      padding: "28px 16px 48px",
    }}>
      {/* Header */}
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 10, color: C.amber, letterSpacing: 6, textTransform: "uppercase", marginBottom: 6 }}>
            Deep Dive · 2021 · Microsoft Research
          </div>
          <h1 style={{
            margin: "0 0 8px",
            fontSize: "clamp(30px, 6vw, 54px)",
            fontWeight: 900,
            letterSpacing: -1,
            color: C.text,
            lineHeight: 1.05,
          }}>
            Swin Transformer
          </h1>
          <div style={{
            fontSize: 13,
            color: C.muted,
            fontFamily: "monospace",
            letterSpacing: 1,
          }}>
            Shifted Window Hierarchical Vision Transformer
          </div>
          <div style={{
            display: "inline-block",
            marginTop: 10,
            padding: "4px 14px",
            background: `${C.amber}18`,
            border: `1px solid ${C.amber}44`,
            borderRadius: 20,
            fontSize: 11,
            color: C.amber,
            fontFamily: "monospace",
          }}>
            ImageNet-1K top-1: 87.3% · COCO bbox AP: 58.7
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", gap: 6, flexWrap: "wrap",
          justifyContent: "center", marginBottom: 28,
        }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: "7px 14px",
              borderRadius: 20,
              border: `1.5px solid ${tab === t.id ? C.amber : C.border}`,
              background: tab === t.id ? `${C.amber}20` : "transparent",
              color: tab === t.id ? C.amber : C.muted,
              cursor: "pointer",
              fontSize: 11,
              fontFamily: "monospace",
              fontWeight: tab === t.id ? 700 : 400,
              transition: "all 0.2s",
              letterSpacing: 0.5,
            }}>{t.label}</button>
          ))}
        </div>

        {/* ── Tab content ── */}
        <div style={{
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 18,
          padding: "28px 24px",
          minHeight: 400,
        }}>

          {/* OVERVIEW */}
          {tab === "overview" && (
            <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 280px" }}>
                <h2 style={{ margin: "0 0 14px", fontSize: 18, color: C.amber, fontWeight: 700 }}>
                  Hierarchical Architecture
                </h2>
                <p style={{ color: C.muted, fontSize: 13, lineHeight: 1.8, margin: "0 0 18px", fontFamily: "monospace" }}>
                  Swin processes images through 4 stages, progressively merging patches to build
                  a multi-scale feature hierarchy — just like a CNN's pyramid — but with
                  transformer-style attention at each scale.
                </p>
                <ArchOverview stage={stage % 6} />
              </div>
              <div style={{ flex: "1 1 220px" }}>
                <h3 style={{ margin: "0 0 12px", fontSize: 14, color: C.amber2, fontWeight: 700 }}>
                  Why hierarchy matters
                </h3>
                {[
                  ["Dense prediction tasks", "Object detection & segmentation need multi-scale features. ViT's single-scale output can't directly feed FPN heads."],
                  ["Linear complexity", "Window attention = O(n) not O(n²). Swin scales to high-res images ViT can't handle."],
                  ["Inductive biases", "Locality (windows) + hierarchy mirror successful CNN designs, improving data efficiency."],
                ].map(([t, d], i) => (
                  <div key={i} style={{
                    marginBottom: 12,
                    padding: "10px 14px",
                    background: C.surface,
                    borderRadius: 8,
                    borderLeft: `3px solid ${[C.teal, C.amber, C.rose][i]}`,
                  }}>
                    <div style={{ fontSize: 12, color: C.text, fontWeight: 700, marginBottom: 4, fontFamily: "monospace" }}>{t}</div>
                    <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.6, fontFamily: "monospace" }}>{d}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WINDOW ATTENTION */}
          {tab === "window" && (
            <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 260px" }}>
                <h2 style={{ margin: "0 0 12px", fontSize: 18, color: C.amber }}>Window-based Self-Attention</h2>
                <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.8, fontFamily: "monospace", margin: "0 0 16px" }}>
                  Instead of attending across all tokens (O(n²)), Swin partitions the feature map
                  into non-overlapping local windows and computes attention only within each window.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontFamily: "monospace", fontSize: 12 }}>
                  {[
                    { label: "ViT attention",  val: "O(H²W²/P⁴)",  color: C.rose,  note: "all-to-all" },
                    { label: "Swin W-MSA",     val: "O(HW·M²/P⁴)", color: C.teal,  note: "window-local" },
                  ].map(r => (
                    <div key={r.label} style={{
                      padding: "10px 14px",
                      background: `${r.color}12`,
                      border: `1px solid ${r.color}44`,
                      borderRadius: 8,
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: r.color }}>{r.label}</span>
                        <span style={{ color: C.text, fontWeight: 700 }}>{r.val}</span>
                      </div>
                      <div style={{ color: C.muted, fontSize: 10, marginTop: 3 }}>{r.note}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 14, padding: "10px 14px", background: C.surface, borderRadius: 8, fontSize: 11, color: C.muted, fontFamily: "monospace", lineHeight: 1.7 }}>
                  M = window size (e.g. 7). For a 56×56 map with M=7:
                  64 windows × 49 tokens each. Attention is fully local within each 7×7 window.
                </div>
              </div>
              <div style={{ flex: "0 0 auto" }}>
                <FeatureGrid shift={0} label={`W-MSA · window=${WIN}×${WIN} · hover to see window`}
                  hovered={hov} setHovered={setHov} showAttn />
              </div>
            </div>
          )}

          {/* SHIFTED WINDOWS */}
          {tab === "shift" && (
            <div>
              <h2 style={{ margin: "0 0 8px", fontSize: 18, color: C.amber }}>Shifted Window Attention</h2>
              <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.8, fontFamily: "monospace", margin: "0 0 20px", maxWidth: 600 }}>
                Pure window attention has no cross-window communication — tokens in different windows
                never interact. Swin alternates between two layouts: W-MSA (regular) and SW-MSA
                (shifted by M/2). Hover a token to see which window it belongs to in each layout.
              </p>
              <ShiftCompare />
              <div style={{ marginTop: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
                {[
                  { title: "Problem", body: "Windows at layer L see no context beyond their boundary.", color: C.rose },
                  { title: "Solution", body: "Shift windows by (M/2, M/2) at layer L+1. Tokens near borders now share a window and can attend to each other.", color: C.teal },
                  { title: "Cyclic shift", body: "Shifting wraps the image cyclically. A masking mechanism prevents attention between non-adjacent rolled regions.", color: C.amber },
                ].map(({ title, body, color }) => (
                  <div key={title} style={{
                    flex: "1 1 200px",
                    padding: "12px 14px",
                    background: `${color}0d`,
                    border: `1px solid ${color}44`,
                    borderRadius: 8,
                  }}>
                    <div style={{ fontSize: 12, color, fontWeight: 700, fontFamily: "monospace", marginBottom: 6 }}>{title}</div>
                    <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.7, fontFamily: "monospace" }}>{body}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PATCH MERGING */}
          {tab === "merge" && (
            <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
              <div style={{ flex: "0 0 auto" }}>
                <h2 style={{ margin: "0 0 12px", fontSize: 18, color: C.amber }}>Patch Merging</h2>
                <PatchMergingViz stage={stage % 4} />
              </div>
              <div style={{ flex: "1 1 220px" }}>
                <h3 style={{ margin: "0 0 12px", fontSize: 14, color: C.amber2 }}>How it works</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontFamily: "monospace", fontSize: 11, color: C.muted, lineHeight: 1.7 }}>
                  {[
                    ["Input", "H×W tokens of dimension C"],
                    ["Sample 2×2", "Pick every other token in rows & cols → 4 groups of (H/2)×(W/2) tokens"],
                    ["Concat", "Stack the 4 groups along channel dim → H/2 × W/2 × 4C"],
                    ["Linear", "LayerNorm + linear project 4C → 2C"],
                    ["Result", "Spatial res halved, channels doubled — just like CNN stride-2 conv"],
                  ].map(([label, desc], i) => (
                    <div key={i} style={{
                      padding: "8px 12px",
                      background: C.surface,
                      borderRadius: 6,
                      borderLeft: `3px solid ${[C.teal, C.amber, C.rust, C.rose, C.sage][i]}`,
                    }}>
                      <span style={{ color: C.text, fontWeight: 700 }}>{label}: </span>{desc}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 14, padding: "10px 14px", background: `${C.amber}0d`, border: `1px solid ${C.amber}33`, borderRadius: 8, fontSize: 11, color: C.muted, fontFamily: "monospace", lineHeight: 1.7 }}>
                  After 3 merging stages: 56×56 → 28×28 → 14×14 → 7×7<br />
                  Channel dims: 96 → 192 → 384 → 768<br />
                  Feature maps usable as FPN backbone for detection.
                </div>
              </div>
            </div>
          )}

          {/* SWIN BLOCK */}
          {tab === "block" && (
            <div>
              <h2 style={{ margin: "0 0 8px", fontSize: 18, color: C.amber }}>Swin Transformer Block Pair</h2>
              <p style={{ fontSize: 13, color: C.muted, fontFamily: "monospace", lineHeight: 1.8, margin: "0 0 20px", maxWidth: 600 }}>
                Swin Blocks always come in pairs. Block A uses regular W-MSA; Block B uses shifted SW-MSA.
                This alternation achieves cross-window connectivity at every two layers.
              </p>
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
                <SwinBlock active shifted={false} />
                <div style={{ display: "flex", alignItems: "center", fontSize: 22, color: C.amber }}>⇄</div>
                <SwinBlock active shifted />
              </div>
              <div style={{ marginTop: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
                {[
                  { label: "LayerNorm", color: C.sage, desc: "Applied before each sub-layer (Pre-LN). More stable than post-LN for deep transformers." },
                  { label: "W/SW-MSA", color: C.amber, desc: "Multi-head self-attention within windows. Number of heads scales with depth (3→6→12→24 for Swin-B)." },
                  { label: "MLP", color: C.teal, desc: "Two linear layers, GELU activation, hidden dim = 4×input dim. Applied token-wise." },
                  { label: "Residuals", color: C.muted, desc: "Both MSA and MLP sub-layers have residual connections, enabling very deep stacking." },
                ].map(r => (
                  <div key={r.label} style={{
                    flex: "1 1 160px",
                    padding: "10px 12px",
                    background: `${r.color}12`,
                    border: `1px solid ${r.color}33`,
                    borderRadius: 8,
                  }}>
                    <div style={{ fontSize: 11, color: r.color, fontWeight: 700, fontFamily: "monospace", marginBottom: 5 }}>{r.label}</div>
                    <div style={{ fontSize: 10.5, color: C.muted, lineHeight: 1.6, fontFamily: "monospace" }}>{r.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* POSITION BIAS */}
          {tab === "posbias" && (
            <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
              <div style={{ flex: "0 0 auto" }}>
                <RelPosBias />
              </div>
              <div style={{ flex: "1 1 220px" }}>
                <h2 style={{ margin: "0 0 12px", fontSize: 18, color: C.amber }}>Relative Position Bias</h2>
                <p style={{ fontSize: 13, color: C.muted, fontFamily: "monospace", lineHeight: 1.8, margin: "0 0 14px" }}>
                  Unlike ViT's absolute positional embeddings added once at input, Swin uses
                  <em style={{ color: C.amber2 }}> relative position bias</em> added directly
                  inside each attention layer.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    ["Formula", "Attn = softmax( QKᵀ/√d + B ) · V", C.amber],
                    ["B matrix", `B ∈ ℝ^{M²×M²}, learned per head. Indices from relative coords (Δrow, Δcol) ∈ [-(M-1), M-1]²`, C.teal],
                    ["Advantage", "Transferable across window sizes at inference via bicubic interpolation.", C.sage],
                    ["vs ViT", "Absolute pos encoding can't generalize to different resolutions. Relative bias can.", C.rose],
                  ].map(([t, d, col]) => (
                    <div key={t} style={{
                      padding: "8px 12px",
                      background: `${col}0d`,
                      border: `1px solid ${col}33`,
                      borderRadius: 7,
                      fontFamily: "monospace",
                    }}>
                      <span style={{ fontSize: 11, color: col, fontWeight: 700 }}>{t}: </span>
                      <span style={{ fontSize: 11, color: C.muted }}>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIT vs SWIN */}
          {tab === "compare" && (
            <div>
              <h2 style={{ margin: "0 0 16px", fontSize: 18, color: C.amber }}>ViT vs Swin Transformer</h2>
              <div style={{ overflowX: "auto" }}>
                <table style={{
                  width: "100%", borderCollapse: "collapse",
                  fontFamily: "monospace", fontSize: 12,
                }}>
                  <thead>
                    <tr>
                      {["Property", "ViT", "Swin"].map((h, i) => (
                        <th key={h} style={{
                          padding: "10px 14px",
                          background: i === 0 ? C.surface : i === 1 ? `${C.rose}18` : `${C.amber}18`,
                          border: `1px solid ${C.border}`,
                          color: i === 0 ? C.muted : i === 1 ? C.rose : C.amber,
                          textAlign: "left", fontWeight: 800, letterSpacing: 1,
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Attention scope",       "Global (all tokens)",          "Local (within windows)"],
                      ["Complexity",            "O(n²) quadratic",              "O(n) linear in tokens"],
                      ["Hierarchy",             "Single scale",                  "Multi-scale (4 stages)"],
                      ["Patch size",            "Fixed large (16×16)",           "4×4 → merged progressively"],
                      ["Position encoding",     "Absolute (added at input)",     "Relative bias (per layer)"],
                      ["Cross-window info",     "Layer 1 (all-to-all)",          "Every 2 layers (SW-MSA)"],
                      ["Dense prediction",      "Needs adapter (ViTDet)",        "Native FPN backbone"],
                      ["Data requirements",     "Huge (JFT-300M to excel)",      "ImageNet-22K sufficient"],
                      ["High-res feasibility",  "Expensive / impractical",       "Efficient at 1024×1024+"],
                      ["SOTA (ImageNet top-1)", "87.1% (ViT-H/14)",              "87.3% (Swin-L)"],
                    ].map(([prop, vit, swin], i) => (
                      <tr key={i} style={{ background: i % 2 === 0 ? "transparent" : `${C.surface}88` }}>
                        <td style={{ padding: "9px 14px", border: `1px solid ${C.border}`, color: C.text, fontWeight: 700 }}>{prop}</td>
                        <td style={{ padding: "9px 14px", border: `1px solid ${C.border}`, color: C.muted }}>{vit}</td>
                        <td style={{ padding: "9px 14px", border: `1px solid ${C.border}`, color: C.amber }}>{swin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: 18, padding: "12px 16px", background: `${C.amber}0d`, border: `1px solid ${C.amber}33`, borderRadius: 8, fontSize: 12, color: C.muted, fontFamily: "monospace", lineHeight: 1.7 }}>
                <strong style={{ color: C.amber }}>Key insight:</strong> Swin is best understood as bringing CNN's inductive biases (locality, hierarchy, translation invariance) into the transformer framework — making it a universal backbone for both classification AND dense prediction tasks like detection and segmentation.
              </div>
            </div>
          )}

        </div>

        {/* Footer legend */}
        <div style={{
          marginTop: 20,
          display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center",
          padding: "12px 20px",
          background: C.surface,
          borderRadius: 12,
          border: `1px solid ${C.border}`,
        }}>
          {[
            ["Swin-T", "28M · 4.5G FLOPs"],
            ["Swin-S", "50M · 8.7G FLOPs"],
            ["Swin-B", "88M · 15.4G FLOPs"],
            ["Swin-L", "197M · 34.5G FLOPs"],
          ].map(([m, s]) => (
            <div key={m} style={{ textAlign: "center", border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 10px" }}>
              <div style={{ fontSize: 11, color: C.amber, fontFamily: "monospace", fontWeight: 700 }}>{m}</div>
              <div style={{ fontSize: 9, color: C.muted, fontFamily: "monospace" }}>{s}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}