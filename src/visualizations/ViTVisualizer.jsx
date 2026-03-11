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
    <div style={{ background:colors.bg, color:colors.text, fontFamily:"'Courier New', monospace", padding:"32px 30px", display:"flex", flexDirection:"column", alignItems:"center", borderRadius:16 }}>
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
        <div style={{ background:colors.surface, border:`1px solid ${colors.border}`, borderRadius:16, padding:24, flex:"0 0 auto", display:"flex", flexDirection:"column", gap:20, minWidth:220 }}>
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

export default ViTVisualizer;
