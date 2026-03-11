import { useState, useEffect, useRef } from "react";

// ─── ViT Visualization (embedded) ──────────────────────────────────────────

const PATCH_SIZE = 4;
const GRID = 4;
const EMBED_DIM = 6;

const colors = {
  bg: "#0a0a0f", surface: "#111118", border: "#1e1e2e",
  accent1: "#7c6af7", accent2: "#f76a8c", accent3: "#6af7c8",
  accent4: "#f7c06a", text: "#e8e8f0", muted: "#6b6b8a",
};

const patchColors = [
  "#7c6af7","#9b6af7","#b56af7","#c96af7",
  "#f76a8c","#f76aa8","#f76ac0","#f76ad8",
  "#6af7c8","#6af7b0","#6af798","#6af780",
  "#f7c06a","#f7d06a","#f7e06a","#f7f06a",
];

function PatchGrid({ activeStep, hoveredPatch, setHoveredPatch }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
      {Array.from({ length: GRID }, (_, row) => (
        <div key={row} style={{ display:"flex", gap:2 }}>
          {Array.from({ length: GRID }, (_, col) => {
            const idx = row * GRID + col;
            const isHovered = hoveredPatch === idx;
            const isActive = activeStep >= 1;
            return (
              <div key={col}
                onMouseEnter={() => setHoveredPatch(idx)}
                onMouseLeave={() => setHoveredPatch(null)}
                style={{
                  width:38, height:38, background: isActive ? `${patchColors[idx]}${isHovered?"ff":"cc"}` : "#1e1e2e",
                  borderRadius:4, border:`1.5px solid ${isHovered?"#fff":isActive?patchColors[idx]+"66":"#2a2a3e"}`,
                  transition:"all 0.3s", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:9, color:"#fff", fontWeight:700,
                  transform: isHovered?"scale(1.18)":"scale(1)",
                  boxShadow: isHovered?`0 0 16px ${patchColors[idx]}88`:"none",
                  fontFamily:"monospace",
                }}
              >{isActive && `P${idx}`}</div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function EmbeddingViz({ activeStep, hoveredPatch }) {
  const pidx = hoveredPatch !== null ? hoveredPatch : 0;
  const shown = activeStep >= 2;
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
      {Array.from({ length: Math.min(6, GRID*GRID) }, (_, i) => {
        const isHighlighted = i === pidx && hoveredPatch !== null;
        return (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:6, opacity: shown?1:0.15, transition:"opacity 0.5s" }}>
            <div style={{
              width:22, height:22, borderRadius:3, background: shown?patchColors[i]:"#2a2a3e",
              fontSize:8, color:"#fff", fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center",
              boxShadow: isHighlighted?`0 0 12px ${patchColors[i]}`:"none",
              transform: isHighlighted?"scale(1.2)":"scale(1)", transition:"all 0.3s", fontFamily:"monospace",
            }}>{shown?`P${i}`:""}</div>
            <div style={{ display:"flex", gap:3 }}>
              {Array.from({ length: EMBED_DIM }, (_, j) => {
                const val = shown ? Math.sin(i*1.3+j*0.9)*0.5+0.5 : 0;
                return <div key={j} style={{ width:12, height:22, borderRadius:2, background:`rgba(124,106,247,${shown?val.toFixed(2):0.1})`, border:`1px solid ${colors.border}`, transition:"all 0.4s" }} />;
              })}
              {activeStep >= 3 && <div style={{ width:12, height:22, borderRadius:2, background:`rgba(247,192,106,${shown?0.9:0.1})`, border:`1.5px solid ${colors.accent4}`, marginLeft:2 }} title="position" />}
            </div>
          </div>
        );
      })}
      <div style={{ fontSize:9, color:colors.muted, marginTop:2, fontFamily:"monospace" }}>
        {activeStep >= 3 ? "+ positional encoding (🟡)" : "patch embeddings"}
      </div>
    </div>
  );
}

function AttentionViz({ activeStep, hoveredPatch }) {
  const shown = activeStep >= 4;
  const pidx = hoveredPatch !== null ? hoveredPatch : 5;
  return (
    <div style={{ opacity: shown?1:0.15, transition:"opacity 0.6s" }}>
      <div style={{ fontSize:10, color:colors.muted, marginBottom:6, fontFamily:"monospace" }}>attention map (patch {pidx} → all)</div>
      <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
        {Array.from({ length: GRID }, (_, row) => (
          <div key={row} style={{ display:"flex", gap:2 }}>
            {Array.from({ length: GRID }, (_, col) => {
              const idx = row*GRID+col;
              const dist = Math.abs(idx-pidx);
              const attn = shown ? Math.exp(-dist*0.4) : 0;
              return (
                <div key={col} style={{
                  width:28, height:28, borderRadius:3,
                  background: idx===pidx ? colors.accent2 : `rgba(124,106,247,${(attn*0.9).toFixed(2)})`,
                  border:`1px solid ${idx===pidx?colors.accent2:colors.border}`,
                  transition:"all 0.4s", display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:8, color:"#fff", fontFamily:"monospace", fontWeight: idx===pidx?800:400,
                }}>
                  {shown?(idx===pidx?"Q":attn>0.5?"●":attn>0.2?"·":""):""}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function TransformerBlock({ activeStep }) {
  const shown = activeStep >= 4;
  const steps2 = [
    { label:"LayerNorm", color:colors.accent3, active: activeStep>=4 },
    { label:"Multi-Head\nSelf-Attention", color:colors.accent1, active: activeStep>=4 },
    { label:"+ Residual", color:colors.accent4, active: activeStep>=5 },
    { label:"LayerNorm", color:colors.accent3, active: activeStep>=5 },
    { label:"MLP / FFN", color:colors.accent2, active: activeStep>=5 },
    { label:"+ Residual", color:colors.accent4, active: activeStep>=5 },
  ];
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:4, border:`1.5px solid ${colors.accent1}44`, borderRadius:10, padding:"10px 12px", background:`${colors.accent1}08`, opacity:shown?1:0.2, transition:"opacity 0.5s" }}>
      <div style={{ fontSize:9, color:colors.accent1, fontFamily:"monospace", marginBottom:2, letterSpacing:2, textTransform:"uppercase" }}>Transformer Block × N</div>
      {steps2.map((s,i) => (
        <div key={i} style={{ background: s.active?`${s.color}22`:"transparent", border:`1px solid ${s.active?s.color+"66":colors.border}`, borderRadius:5, padding:"4px 10px", fontSize:10, color:s.active?s.color:colors.muted, fontFamily:"monospace", whiteSpace:"pre", textAlign:"center", transition:"all 0.4s", boxShadow:s.active?`0 0 8px ${s.color}22`:"none" }}>
          {s.label}
        </div>
      ))}
    </div>
  );
}

const STEPS = [
  { title:"Input Image", short:"Image", desc:"A raw image is fed into the ViT. Unlike CNNs, there are no convolutional layers — the image is treated as a flat grid to be sliced.", detail:"ViT accepts images of fixed size (e.g. 224×224). The key insight is that images can be processed like sequences, similar to words in NLP." },
  { title:"Patch Splitting", short:"Patches", desc:"The image is divided into fixed-size non-overlapping patches (e.g. 16×16 px). Each patch becomes a 'token' — analogous to a word in NLP.", detail:"For a 224×224 image with 16×16 patches: 14×14 = 196 patches. Each patch is flattened into a 1D vector (16×16×3 = 768 values for RGB)." },
  { title:"Linear Embedding", short:"Embed", desc:"Each patch vector is projected into a dense embedding space via a learned linear layer. This creates a fixed-size token representation.", detail:"A trainable weight matrix E maps each flattened patch to a D-dimensional embedding (e.g. D=768). This is the 'token embedding' step." },
  { title:"Positional Encoding", short:"Pos Enc", desc:"Since transformers have no notion of order, positional embeddings are added to each token, encoding spatial location in the image.", detail:"Learnable 1D positional embeddings are added: z = E·xₚ + Eₚₒₛ. This tells the model which patch came from where (top-left vs bottom-right)." },
  { title:"Multi-Head Self-Attention", short:"Attention", desc:"Every patch attends to every other patch. Each head learns different spatial relationships — edges, textures, semantics across the image.", detail:"Attention(Q,K,V) = softmax(QKᵀ/√d)·V. With multiple heads, the model captures diverse relationships: local textures AND long-range dependencies simultaneously." },
  { title:"MLP & Residual", short:"MLP", desc:"Each token passes through a 2-layer MLP with GELU activation. Residual connections and LayerNorm stabilize training across many layers.", detail:"The MLP expands dimensionality (4×D) then contracts back. Residuals prevent vanishing gradients. N such blocks are stacked (e.g. N=12 for ViT-Base)." },
  { title:"CLS Token → Classification", short:"Output", desc:"A special [CLS] token is prepended to the sequence. After all transformer layers, its output is used for final image classification.", detail:"The [CLS] token aggregates global information from all patches via attention. Its final representation is fed to an MLP head to predict the class label." },
];

function ViTVisualizer() {
  const [activeStep, setActiveStep] = useState(0);
  const [hoveredPatch, setHoveredPatch] = useState(null);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef(null);
  const step = STEPS[activeStep];

  useEffect(() => { return () => clearInterval(timerRef.current); }, []);

  const goTo = (i) => setActiveStep(i);
  const toggleAuto = () => {
    if (animating) { clearInterval(timerRef.current); setAnimating(false); }
    else {
      setAnimating(true);
      timerRef.current = setInterval(() => {
        setActiveStep(s => {
          if (s >= STEPS.length - 1) { clearInterval(timerRef.current); setAnimating(false); return s; }
          return s + 1;
        });
      }, 1800);
    }
  };

  return (
    <div style={{ background:colors.bg, color:colors.text, fontFamily:"'Courier New', monospace", padding:"32px 20px", display:"flex", flexDirection:"column", alignItems:"center", borderRadius:16 }}>
      <div style={{ textAlign:"center", marginBottom:32 }}>
        <div style={{ fontSize:11, letterSpacing:6, color:colors.accent1, textTransform:"uppercase", marginBottom:8 }}>Interactive Explainer</div>
        <h1 style={{ fontSize:"clamp(28px,5vw,48px)", fontWeight:900, margin:0, background:`linear-gradient(135deg,${colors.accent1},${colors.accent2},${colors.accent3})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", letterSpacing:-1, fontFamily:"Georgia,serif" }}>Vision Transformer</h1>
        <div style={{ color:colors.muted, fontSize:13, marginTop:6 }}>How ViT sees the world — step by step</div>
      </div>

      <div style={{ display:"flex", gap:6, marginBottom:28, flexWrap:"wrap", justifyContent:"center" }}>
        {STEPS.map((s,i) => (
          <button key={i} onClick={() => goTo(i)} style={{ padding:"6px 12px", borderRadius:20, border:`1.5px solid ${i===activeStep?colors.accent1:i<activeStep?colors.accent1+"55":colors.border}`, background: i===activeStep?`${colors.accent1}22`:"transparent", color: i===activeStep?colors.accent1:i<activeStep?colors.accent1+"99":colors.muted, cursor:"pointer", fontSize:11, fontFamily:"monospace", fontWeight: i===activeStep?700:400, transition:"all 0.25s", letterSpacing:0.5 }}>
            {i < activeStep ? "✓ " : `${i+1}. `}{s.short}
          </button>
        ))}
      </div>

      <div style={{ display:"flex", gap:24, maxWidth:1000, width:"100%", flexWrap:"wrap", justifyContent:"center", alignItems:"flex-start" }}>
        <div style={{ background:colors.surface, border:`1px solid ${colors.border}`, borderRadius:16, padding:24, flex:"0 0 auto", display:"flex", flexDirection:"column", gap:20, minWidth:280 }}>
          <div style={{ fontSize:11, color:colors.muted, letterSpacing:3, textTransform:"uppercase" }}>Visual</div>
          <div>
            <div style={{ fontSize:10, color:colors.muted, marginBottom:6, fontFamily:"monospace" }}>
              {activeStep===0?"input image (16×16 grid)":`${GRID*GRID} patches`}
              {hoveredPatch!==null && activeStep>=1 && <span style={{ color:colors.accent1, marginLeft:8 }}>→ patch {hoveredPatch} selected</span>}
            </div>
            <PatchGrid activeStep={activeStep} hoveredPatch={hoveredPatch} setHoveredPatch={setHoveredPatch} />
          </div>
          {activeStep >= 2 && (
            <div>
              <div style={{ width:"100%", height:1, background:colors.border, margin:"4px 0" }} />
              <div style={{ fontSize:10, color:colors.muted, marginBottom:6 }}>token embeddings (first 6 patches)</div>
              <EmbeddingViz activeStep={activeStep} hoveredPatch={hoveredPatch} />
            </div>
          )}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:16, flex:"0 0 auto", minWidth:160 }}>
          <div style={{ background: activeStep>=6?`${colors.accent2}22`:colors.surface, border:`1.5px solid ${activeStep>=6?colors.accent2:colors.border}`, borderRadius:10, padding:"8px 14px", textAlign:"center", transition:"all 0.5s", opacity: activeStep>=4?1:0.2 }}>
            <div style={{ fontSize:9, color:colors.accent2, fontFamily:"monospace", letterSpacing:2 }}>[CLS] TOKEN</div>
            <div style={{ fontSize:10, color:colors.muted, marginTop:2 }}>classification head</div>
            {activeStep>=6 && <div style={{ fontSize:12, color:colors.accent2, marginTop:4, fontWeight:700 }}>→ class label 🏷️</div>}
          </div>
          <div style={{ textAlign:"center", color:colors.muted, fontSize:18 }}>↕</div>
          <TransformerBlock activeStep={activeStep} />
          <div style={{ textAlign:"center", color:colors.muted, fontSize:18 }}>↕</div>
          <div style={{ background: activeStep>=1?`${colors.accent1}11`:colors.surface, border:`1px solid ${activeStep>=1?colors.accent1+"44":colors.border}`, borderRadius:10, padding:"8px 14px", textAlign:"center", transition:"all 0.4s" }}>
            <div style={{ fontSize:9, color:colors.accent1, fontFamily:"monospace", letterSpacing:2 }}>PATCH TOKENS</div>
            <div style={{ fontSize:10, color:colors.muted, marginTop:2 }}>{GRID*GRID} × D sequence</div>
          </div>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:16, flex:"1 1 220px", maxWidth:320 }}>
          {activeStep>=4 && (
            <div style={{ background:colors.surface, border:`1px solid ${colors.border}`, borderRadius:16, padding:16 }}>
              <AttentionViz activeStep={activeStep} hoveredPatch={hoveredPatch} />
              <div style={{ fontSize:9, color:colors.muted, marginTop:8, fontFamily:"monospace" }}>hover patches to see attention ↑</div>
            </div>
          )}
          <div style={{ background:colors.surface, border:`1.5px solid ${colors.accent1}44`, borderRadius:16, padding:20 }}>
            <div style={{ fontSize:9, color:colors.accent1, letterSpacing:3, textTransform:"uppercase", marginBottom:8 }}>Step {activeStep+1} / {STEPS.length}</div>
            <h2 style={{ margin:"0 0 10px", fontSize:18, fontWeight:800, color:colors.text, fontFamily:"Georgia,serif" }}>{step.title}</h2>
            <p style={{ margin:"0 0 12px", fontSize:13, lineHeight:1.7, color:colors.text }}>{step.desc}</p>
            <div style={{ background:`${colors.accent1}0d`, border:`1px solid ${colors.accent1}33`, borderRadius:8, padding:"10px 12px", fontSize:11, color:colors.muted, lineHeight:1.7, fontFamily:"monospace" }}>{step.detail}</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => goTo(Math.max(0,activeStep-1))} disabled={activeStep===0} style={{ flex:1, padding:"10px 0", background:"transparent", border:`1px solid ${colors.border}`, color: activeStep===0?colors.muted:colors.text, borderRadius:8, cursor: activeStep===0?"default":"pointer", fontSize:13, fontFamily:"monospace", transition:"all 0.2s" }}>← prev</button>
            <button onClick={toggleAuto} style={{ flex:1, padding:"10px 0", background: animating?`${colors.accent2}22`:`${colors.accent1}22`, border:`1px solid ${animating?colors.accent2:colors.accent1}`, color: animating?colors.accent2:colors.accent1, borderRadius:8, cursor:"pointer", fontSize:13, fontFamily:"monospace", transition:"all 0.2s" }}>{animating?"⏸ pause":"▶ auto"}</button>
            <button onClick={() => goTo(Math.min(STEPS.length-1,activeStep+1))} disabled={activeStep===STEPS.length-1} style={{ flex:1, padding:"10px 0", background:"transparent", border:`1px solid ${colors.border}`, color: activeStep===STEPS.length-1?colors.muted:colors.text, borderRadius:8, cursor: activeStep===STEPS.length-1?"default":"pointer", fontSize:13, fontFamily:"monospace", transition:"all 0.2s" }}>next →</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth:1000, width:"100%", marginTop:32, background:colors.surface, border:`1px solid ${colors.border}`, borderRadius:16, padding:"20px 24px", display:"flex", gap:20, flexWrap:"wrap" }}>
        {[
          { label:"ViT-Base", val:"86M params, 12 layers, D=768" },
          { label:"ViT-Large", val:"307M params, 24 layers, D=1024" },
          { label:"ViT-Huge", val:"632M params, 32 layers, D=1280" },
          { label:"Patch size", val:"Typically 16×16 or 32×32 px" },
          { label:"Key advantage", val:"Global attention from layer 1" },
          { label:"Training", val:"Needs large datasets (JFT-300M, ImageNet-21k)" },
        ].map((item,i) => (
          <div key={i} style={{ flex:"1 1 160px" }}>
            <div style={{ fontSize:9, color:colors.accent1, letterSpacing:2, textTransform:"uppercase", marginBottom:3 }}>{item.label}</div>
            <div style={{ fontSize:11, color:colors.text, fontFamily:"monospace" }}>{item.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Gallery Shell ──────────────────────────────────────────────────────────

const VISUALIZATIONS = [
  {
    id: "vit",
    title: "Vision Transformer (ViT)",
    subtitle: "How transformers replaced CNNs for image understanding",
    tags: ["Deep Learning", "Computer Vision", "Attention"],
    difficulty: "Intermediate",
    readTime: "8 min",
    published: "2025",
    description: `The Vision Transformer (ViT) applies the transformer architecture — originally designed for NLP — directly to images. Instead of using convolutional filters, ViT slices an image into fixed patches, treats each as a token, and processes them through standard self-attention layers. This interactive explainer walks through all 7 stages of the ViT pipeline, from raw pixel input to final class prediction.`,
    keyInsights: [
      "Images can be treated as sequences of patch tokens",
      "Self-attention enables global context from the very first layer",
      "Positional embeddings compensate for the lack of spatial inductive bias",
      "A special [CLS] token aggregates information for classification",
    ],
    component: ViTVisualizer,
    accentColor: "#7c6af7",
  },
  // Add more visualizations here...
];

const GALLERY_COLORS = {
  bg: "#07070d",
  surface: "#0e0e18",
  card: "#111120",
  border: "#1a1a2e",
  text: "#ededf5",
  muted: "#555570",
  accent: "#7c6af7",
};

function TagPill({ tag, color }) {
  return (
    <span style={{
      padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: `${color || GALLERY_COLORS.accent}18`,
      border: `1px solid ${color || GALLERY_COLORS.accent}40`,
      color: color || GALLERY_COLORS.accent,
      fontFamily: "'DM Mono', 'Courier New', monospace",
      letterSpacing: 0.3,
    }}>{tag}</span>
  );
}

function VisualizationCard({ viz, onOpen }) {
  const [hovered, setHovered] = useState(false);
  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: GALLERY_COLORS.card,
        border: `1.5px solid ${hovered ? viz.accentColor + "60" : GALLERY_COLORS.border}`,
        borderRadius: 20,
        padding: "28px 30px",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(.22,.68,0,1.2)",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered ? `0 20px 60px ${viz.accentColor}18, 0 4px 20px rgba(0,0,0,0.4)` : "0 2px 12px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
      onClick={() => onOpen(viz.id)}
    >
      {/* Subtle glow bg */}
      <div style={{ position:"absolute", top:-40, right:-40, width:180, height:180, borderRadius:"50%", background:`radial-gradient(circle, ${viz.accentColor}12 0%, transparent 70%)`, pointerEvents:"none" }} />

      {/* Meta row */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {viz.tags.map(t => <TagPill key={t} tag={t} color={viz.accentColor} />)}
        </div>
        <div style={{ display:"flex", gap:12, fontSize:11, color:GALLERY_COLORS.muted, fontFamily:"'DM Mono','Courier New',monospace" }}>
          <span>⏱ {viz.readTime}</span>
          <span style={{ color: viz.accentColor + "cc", background:`${viz.accentColor}15`, padding:"2px 8px", borderRadius:10 }}>{viz.difficulty}</span>
        </div>
      </div>

      {/* Title */}
      <h2 style={{ margin:"0 0 8px", fontSize:22, fontWeight:800, color:GALLERY_COLORS.text, fontFamily:"'Playfair Display', Georgia, serif", lineHeight:1.25, letterSpacing:-0.3 }}>
        {viz.title}
      </h2>
      <p style={{ margin:"0 0 16px", fontSize:13, color:GALLERY_COLORS.muted, fontFamily:"Georgia, serif", fontStyle:"italic", lineHeight:1.5 }}>
        {viz.subtitle}
      </p>

      {/* Description */}
      <p style={{ margin:"0 0 20px", fontSize:14, color:GALLERY_COLORS.text, opacity:0.75, lineHeight:1.75, fontFamily:"Georgia, serif" }}>
        {viz.description.slice(0, 200)}…
      </p>

      {/* Key insights */}
      <div style={{ borderTop:`1px solid ${GALLERY_COLORS.border}`, paddingTop:16, marginBottom:20 }}>
        <div style={{ fontSize:10, color:GALLERY_COLORS.muted, letterSpacing:2.5, textTransform:"uppercase", marginBottom:10, fontFamily:"'DM Mono','Courier New',monospace" }}>Key Concepts</div>
        <ul style={{ margin:0, padding:0, listStyle:"none", display:"flex", flexDirection:"column", gap:6 }}>
          {viz.keyInsights.slice(0,3).map((ins, i) => (
            <li key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", fontSize:12, color:GALLERY_COLORS.text, opacity:0.7, fontFamily:"Georgia, serif", lineHeight:1.5 }}>
              <span style={{ color:viz.accentColor, marginTop:2, fontSize:10, flexShrink:0 }}>◆</span>
              {ins}
            </li>
          ))}
        </ul>
      </div>

      {/* CTA */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontSize:12, color:GALLERY_COLORS.muted, fontFamily:"'DM Mono','Courier New',monospace" }}>{viz.published}</span>
        <span style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:viz.accentColor, fontWeight:700, fontFamily:"'DM Mono','Courier New',monospace", transition:"gap 0.2s", gap: hovered ? 10 : 6 }}>
          Open Interactive <span style={{ fontSize:16 }}>→</span>
        </span>
      </div>
    </article>
  );
}

function FullPost({ viz, onClose }) {
  const Component = viz.component;
  const [entered, setEntered] = useState(false);
  useEffect(() => { setTimeout(() => setEntered(true), 30); }, []);

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:100, overflowY:"auto",
      background: GALLERY_COLORS.bg,
      opacity: entered ? 1 : 0,
      transform: entered ? "translateY(0)" : "translateY(24px)",
      transition: "opacity 0.35s, transform 0.35s",
    }}>
      {/* Nav bar */}
      <nav style={{ position:"sticky", top:0, zIndex:10, background:`${GALLERY_COLORS.bg}ee`, backdropFilter:"blur(12px)", borderBottom:`1px solid ${GALLERY_COLORS.border}`, padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <button onClick={onClose} style={{ background:"transparent", border:`1px solid ${GALLERY_COLORS.border}`, color:GALLERY_COLORS.muted, borderRadius:8, padding:"7px 16px", cursor:"pointer", fontSize:13, fontFamily:"'DM Mono','Courier New',monospace", transition:"all 0.2s" }}>
          ← Back to Gallery
        </button>
        <div style={{ display:"flex", gap:6 }}>
          {viz.tags.map(t => <TagPill key={t} tag={t} color={viz.accentColor} />)}
        </div>
      </nav>

      {/* Hero */}
      <header style={{ maxWidth:800, margin:"60px auto 0", padding:"0 28px", textAlign:"center" }}>
        <div style={{ fontSize:11, letterSpacing:4, color:viz.accentColor, textTransform:"uppercase", marginBottom:14, fontFamily:"'DM Mono','Courier New',monospace" }}>
          Interactive Visualization
        </div>
        <h1 style={{ fontSize:"clamp(32px,5vw,54px)", fontWeight:900, color:GALLERY_COLORS.text, fontFamily:"'Playfair Display',Georgia,serif", margin:"0 0 16px", lineHeight:1.15, letterSpacing:-1 }}>
          {viz.title}
        </h1>
        <p style={{ fontSize:17, color:GALLERY_COLORS.muted, fontFamily:"Georgia,serif", fontStyle:"italic", lineHeight:1.6, margin:"0 0 28px" }}>
          {viz.subtitle}
        </p>
        <div style={{ display:"flex", justifyContent:"center", gap:20, fontSize:12, color:GALLERY_COLORS.muted, fontFamily:"'DM Mono','Courier New',monospace", borderTop:`1px solid ${GALLERY_COLORS.border}`, borderBottom:`1px solid ${GALLERY_COLORS.border}`, padding:"14px 0", marginBottom:40 }}>
          <span>Published {viz.published}</span>
          <span style={{ color:GALLERY_COLORS.border }}>|</span>
          <span>⏱ {viz.readTime} read</span>
          <span style={{ color:GALLERY_COLORS.border }}>|</span>
          <span style={{ color:viz.accentColor }}>{viz.difficulty}</span>
        </div>
      </header>

      {/* Article body */}
      <main style={{ maxWidth:800, margin:"0 auto", padding:"0 28px 80px" }}>

        {/* Intro */}
        <section style={{ marginBottom:40 }}>
          <p style={{ fontSize:16, lineHeight:1.85, color:GALLERY_COLORS.text, opacity:0.82, fontFamily:"Georgia,serif" }}>
            {viz.description}
          </p>
        </section>

        {/* Key insights */}
        <section style={{ background:GALLERY_COLORS.surface, border:`1px solid ${viz.accentColor}30`, borderRadius:16, padding:"24px 28px", marginBottom:40 }}>
          <div style={{ fontSize:10, letterSpacing:3, color:viz.accentColor, textTransform:"uppercase", marginBottom:16, fontFamily:"'DM Mono','Courier New',monospace" }}>What You'll Learn</div>
          <ul style={{ margin:0, padding:0, listStyle:"none", display:"flex", flexDirection:"column", gap:12 }}>
            {viz.keyInsights.map((ins, i) => (
              <li key={i} style={{ display:"flex", gap:12, alignItems:"flex-start", fontSize:14, color:GALLERY_COLORS.text, opacity:0.85, fontFamily:"Georgia,serif", lineHeight:1.6 }}>
                <span style={{ color:viz.accentColor, fontWeight:900, flexShrink:0, marginTop:1 }}>0{i+1}</span>
                {ins}
              </li>
            ))}
          </ul>
        </section>

        {/* Interactive component */}
        <section style={{ marginBottom:48 }}>
          <div style={{ fontSize:10, letterSpacing:3, color:GALLERY_COLORS.muted, textTransform:"uppercase", marginBottom:16, fontFamily:"'DM Mono','Courier New',monospace" }}>
            ◆ Interactive Demo
          </div>
          <div style={{ borderRadius:20, overflow:"hidden", border:`1px solid ${GALLERY_COLORS.border}` }}>
            <Component />
          </div>
        </section>

        {/* Footer note */}
        <div style={{ borderTop:`1px solid ${GALLERY_COLORS.border}`, paddingTop:28, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <p style={{ fontSize:13, color:GALLERY_COLORS.muted, fontFamily:"Georgia,serif", margin:0 }}>
            Built with React · Part of the AI Visualizations series
          </p>
          <button onClick={onClose} style={{ background:`${viz.accentColor}18`, border:`1px solid ${viz.accentColor}50`, color:viz.accentColor, borderRadius:8, padding:"8px 20px", cursor:"pointer", fontSize:13, fontFamily:"'DM Mono','Courier New',monospace" }}>
            ← All posts
          </button>
        </div>
      </main>
    </div>
  );
}

export default function Gallery() {
  const [openId, setOpenId] = useState(null);
  const openViz = VISUALIZATIONS.find(v => v.id === openId);

  return (
    <div style={{ minHeight:"100vh", background:GALLERY_COLORS.bg, color:GALLERY_COLORS.text }}>
      {openViz && <FullPost viz={openViz} onClose={() => setOpenId(null)} />}

      {/* Site header */}
      <header style={{ borderBottom:`1px solid ${GALLERY_COLORS.border}`, padding:"22px 48px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontSize:18, fontWeight:900, color:GALLERY_COLORS.text, fontFamily:"'Playfair Display',Georgia,serif", letterSpacing:-0.5 }}>
            AI Visualizations
          </div>
          <div style={{ fontSize:11, color:GALLERY_COLORS.muted, fontFamily:"'DM Mono','Courier New',monospace", marginTop:2 }}>
            Interactive explainers for modern ML concepts
          </div>
        </div>
        <div style={{ fontSize:12, color:GALLERY_COLORS.muted, fontFamily:"'DM Mono','Courier New',monospace" }}>
          {VISUALIZATIONS.length} post{VISUALIZATIONS.length !== 1 ? "s" : ""}
        </div>
      </header>

      {/* Hero */}
      <div style={{ maxWidth:700, margin:"72px auto 56px", padding:"0 48px", textAlign:"center" }}>
        <div style={{ fontSize:11, letterSpacing:5, color:GALLERY_COLORS.accent, textTransform:"uppercase", marginBottom:16, fontFamily:"'DM Mono','Courier New',monospace" }}>
          Learn by Doing
        </div>
        <h1 style={{ fontSize:"clamp(36px,6vw,64px)", fontWeight:900, color:GALLERY_COLORS.text, fontFamily:"'Playfair Display',Georgia,serif", margin:"0 0 20px", lineHeight:1.1, letterSpacing:-2 }}>
          Machine Learning,<br />
          <span style={{ background:`linear-gradient(135deg, #7c6af7, #f76a8c)`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            made interactive.
          </span>
        </h1>
        <p style={{ fontSize:16, color:GALLERY_COLORS.muted, lineHeight:1.7, fontFamily:"Georgia,serif", fontStyle:"italic" }}>
          Step-by-step visual explainers for the architectures, algorithms, and ideas shaping modern AI.
        </p>
      </div>

      {/* Grid */}
      <main style={{ maxWidth:960, margin:"0 auto", padding:"0 32px 80px", display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(380px, 1fr))", gap:24 }}>
        {VISUALIZATIONS.map(viz => (
          <VisualizationCard key={viz.id} viz={viz} onOpen={setOpenId} />
        ))}

        {/* Placeholder for future posts */}
        <div style={{ background:`${GALLERY_COLORS.card}80`, border:`1.5px dashed ${GALLERY_COLORS.border}`, borderRadius:20, padding:"28px 30px", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:280, gap:12, opacity:0.5 }}>
          <div style={{ fontSize:28, color:GALLERY_COLORS.muted }}>＋</div>
          <div style={{ fontSize:14, color:GALLERY_COLORS.muted, fontFamily:"'DM Mono','Courier New',monospace", textAlign:"center" }}>More visualizations<br />coming soon</div>
        </div>
      </main>
    </div>
  );
}
