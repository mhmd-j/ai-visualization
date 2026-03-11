import { useState, useEffect } from "react";
import ViTVisualizer from './visualizations/ViTVisualizer.jsx';
import SwinViz from './visualizations/SwinViz.jsx';

// ─── Gallery Shell ──────────────────────────────────────────────────────────

const VISUALIZATIONS = [
  {
    id: "vit",
    title: "Vision Transformer (ViT)",
    subtitle: "How transformers replaced CNNs for image understanding",
    tags: ["Deep Learning", "Computer Vision", "Attention"],
    difficulty: "Intermediate",
    readTime: "8 min",
    published: "2026",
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
  {
    id: "swin",
    title: "Swin Transformer",
    subtitle: "How hierarchical windows brought CNNs' best ideas into the transformer era",
    tags: ["Deep Learning", "Computer Vision", "Hierarchical"],
    difficulty: "Advanced",
    readTime: "10 min",
    published: "2026",
    description: `The Swin Transformer addresses ViT's key limitations — quadratic complexity and single-scale features — by introducing shifted windows and a hierarchical stage design. Instead of attending globally across all patches, Swin restricts attention to local windows and alternates between regular and shifted partitions to enable cross-window connectivity. This produces a multi-scale feature pyramid natively usable as a backbone for detection and segmentation, not just classification.`,
    keyInsights: [
      "Window-based attention reduces complexity from O(n²) to O(n)",
      "Shifted windows connect neighbouring regions every two layers",
      "Patch merging creates a 4-stage hierarchy (56×56 → 7×7 tokens)",
      "Relative position bias generalises better than absolute encodings",
    ],
    component: SwinViz,
    accentColor: "#e8a030",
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
          <span style={{ whiteSpace:"nowrap" }}>⏱ {viz.readTime}</span>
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
        <span style={{ display:"flex", alignItems:"center", fontSize:13, color:viz.accentColor, fontWeight:700, fontFamily:"'DM Mono','Courier New',monospace", transition:"gap 0.2s", gap: hovered ? 10 : 6 }}>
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
      <header style={{ maxWidth:1200, margin:"60px auto 0", padding:"0 48px", textAlign:"center" }}>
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
      <main style={{ maxWidth:1200, margin:"0 auto", padding:"0 48px 80px" }}>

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
          <div style={{ borderRadius:20, overflow:"hidden", border:`1px solid ${GALLERY_COLORS.border}`, width:"100%" }}>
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
      <header style={{ borderBottom:`1px solid ${GALLERY_COLORS.border}`, padding:"22px 64px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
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
      <div style={{ maxWidth:860, margin:"72px auto 56px", padding:"0 48px", textAlign:"center" }}>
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
      <main style={{ maxWidth:1200, margin:"0 auto", padding:"0 48px 80px", display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(420px, 1fr))", gap:24 }}>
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
