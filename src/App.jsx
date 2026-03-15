import { useEffect, useRef, useState } from "react";
import FeedbackDashboard from "./feedback/FeedbackDashboard";
import NarrativeHealth from "./feedback/NarrativeHealth";
import MarketSignals from "./feedback/MarketSignals";
import FeedbackIntelligence from "./feedback/FeedbackIntelligence";
import NarrativeImpact from "./feedback/NarrativeImpact";
import AlignmentScore from "./feedback/AlignmentScore";
import ConfidenceScoreCard from "./feedback/ConfidenceScoreCard";
import NarrativeIntelligence from "./feedback/NarrativeIntelligence";
import AIInsights from "./feedback/AIInsights";

const P = {
  50: "#EEEDFE", 100: "#CECBF6", 200: "#AFA9EC",
  400: "#7F77DD", 600: "#534AB7", 800: "#3C3489", 900: "#26215C",
};
const S = {
  bg: "#F4F3FF", sidebar: "#EBE9FC", card: "#FFFFFF",
  border: "#D6D3F7", text: "#26215C", muted: "#6B63B5", light: "#AFA9EC",
};

const DEFAULT_CAP_LAYOUT = {
  features: { x: 0, y: 0, w: 48, h: 250 },
  integrations: { x: 52, y: 0, w: 48, h: 250 },
  featureBenefits: { x: 0, y: 268, w: 58, h: 470 },
  summary: { x: 62, y: 286, w: 38, h: 120 },
};

const DEFAULT_PRODUCT_LAYOUT = {
  problem: { x: 0, y: 0, w: 100, h: 220 },
  problemStatement: { x: 0, y: 238, w: 48, h: 180 },
  solution: { x: 52, y: 238, w: 48, h: 220 },
  audience: { x: 0, y: 436, w: 48, h: 220 },
  diff: { x: 52, y: 476, w: 48, h: 180 },
};

const DEFAULT_COMP_LAYOUT = {
  competitors: { x: 0, y: 0, w: 34, h: 180 },
  comparison: { x: 38, y: 0, w: 62, h: 330 },
  differentiators: { x: 0, y: 198, w: 48, h: 180 },
  proofPoints: { x: 52, y: 348, w: 48, h: 170 },
  battleCard: { x: 0, y: 396, w: 48, h: 150 },
};

const DEFAULT_POSITIONING_LAYOUT = {
  statement: { x: 0, y: 0, w: 62, h: 220 },
  valueProp: { x: 66, y: 0, w: 34, h: 190 },
  tagline: { x: 0, y: 238, w: 58, h: 250 },
  keyValue: { x: 62, y: 208, w: 38, h: 170 },
};

const DEFAULT_MESSAGING_LAYOUT = {
  headline: { x: 0, y: 0, w: 44, h: 170 },
  pillars: { x: 48, y: 0, w: 52, h: 230 },
  elevator: { x: 0, y: 188, w: 44, h: 170 },
  framework: { x: 48, y: 248, w: 52, h: 190 },
};

const DEFAULT_AUDIENCE_LAYOUT = {
  primary: { x: 0, y: 0, w: 58, h: 240 },
 secondary: { x: 62, y: 0, w: 38, h: 170 },
  persona: { x: 0, y: 258, w: 100, h: 190 },
};

const DEFAULT_STRATEGY_LAYOUT = {
  goal: { x: 0, y: 0, w: 34, h: 160 },
  icp: { x: 38, y: 0, w: 30, h: 180 },
  channels: { x: 72, y: 0, w: 28, h: 180 },
  brief: { x: 0, y: 198, w: 100, h: 190 },
};

const DEFAULT_STORY_LAYOUT = {
  origin: { x: 0, y: 0, w: 38, h: 170 },
  customer: { x: 42, y: 0, w: 58, h: 220 },
  demo: { x: 0, y: 188, w: 38, h: 170 },
  arc: { x: 42, y: 238, w: 58, h: 210 },
};

const DEFAULT_ASSETS_LAYOUT = {
  notes: { x: 0, y: 0, w: 42, h: 170 },
  linkedin: { x: 46, y: 0, w: 54, h: 170 },
  email: { x: 0, y: 188, w: 48, h: 170 },
  press: { x: 52, y: 188, w: 48, h: 170 },
};

const CAP_TILE_LIMITS = {
  features: { minW: 28, minH: 180 },
  integrations: { minW: 28, minH: 180 },
  featureBenefits: { minW: 36, minH: 320 },
  summary: { minW: 28, minH: 96 },
};

const DEFAULT_TILE_LIMITS = {
  minW: 28,
  minH: 120,
};

function boundedNarrativeScore(text, base = 3) {
  const length = text?.trim().length || 0;
  return Math.max(1, Math.min(10, base + Math.round(length / 60)));
}

function average(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function addDays(dateString, days) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function nextVersionLabel(version) {
  const match = String(version || "v1.0").match(/(\d+)(?:\.(\d+))?/);
  if (!match) return "v2.0";
  const major = Number(match[1] || 1);
  const minor = Number(match[2] || 0);
  return `v${major}.${minor + 1}`;
}

async function callClaude(prompt) {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514", max_tokens: 1000,
        system: "You are a product marketing expert. Be concise and direct. No markdown symbols.",
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await res.json();
    return data.content?.[0]?.text || "";
  } catch { return "Error generating suggestion."; }
}

function PField({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: S.text }}>{label}</span>
      </div>
      <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
        style={{
          width: "100%", boxSizing: "border-box", padding: "8px 10px",
          fontSize: 13, fontFamily: "inherit", lineHeight: 1.5,
          border: `1px solid ${S.border}`, borderRadius: 8,
          background: S.bg, color: S.text, resize: "vertical", outline: "none",
        }} />
    </div>
  );
}

function CanvasField({ label, value, onChange, placeholder, rows = 4, minHeight = 150, accent = P[50] }) {
  return (
    <div style={{
      background: accent,
      border: `1px solid ${S.border}`,
      borderRadius: 14,
      padding: 16,
      boxShadow: "0 1px 0 rgba(38, 33, 92, 0.03)",
      minHeight,
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      overflow: "hidden",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: S.text }}>{label}</span>
      </div>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        style={{
          width: "100%",
          flex: 1,
          boxSizing: "border-box",
          padding: "0",
          fontSize: 13,
          fontFamily: "inherit",
          lineHeight: 1.6,
          border: "none",
          background: "transparent",
          color: S.text,
          resize: "none",
          outline: "none",
        }}
      />
    </div>
  );
}

function FeatureBenefitTable({ items, onChange }) {
  const updateItem = (index, key, value) => {
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  };

  const addItem = () => {
    onChange([...items, { feature: "", benefit: "" }]);
  };

  const removeItem = index => {
    onChange(items.filter((_, i) => i !== index));
  };

  const visibleItems = items.length ? items : [{ feature: "", benefit: "" }];

  return (
    <div style={{
      background: "linear-gradient(180deg, #F8F7FF 0%, #F1EFFF 100%)",
      border: `1px solid ${S.border}`,
      borderRadius: 14,
      padding: 16,
      minHeight: 320,
      minWidth: 0,
      overflow: "hidden",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: S.text }}>Feature + Benefit</div>
          <div style={{ fontSize: 11, color: S.muted, marginTop: 3 }}>Add structured feature entries in a canvas-style editor.</div>
        </div>
        <button
          onClick={addItem}
          style={{
            border: "none",
            background: P[600],
            color: "white",
            borderRadius: 10,
            padding: "8px 12px",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          + Add Feature
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 16 }}>
        {visibleItems.map((item, index) => (
          <div key={`feature-preview-${index}`} style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 12, padding: 14, minHeight: 118 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: S.text, lineHeight: 1.3 }}>
                {item.feature || `Feature ${index + 1}`}
              </div>
              <span style={{ fontSize: 11, color: P[600], background: P[50], borderRadius: 999, padding: "4px 10px", whiteSpace: "nowrap" }}>
                Feature
              </span>
            </div>
            <div style={{ fontSize: 13, color: S.muted, lineHeight: 1.55 }}>
              {item.benefit || "Capture the customer-facing benefit for this feature."}
            </div>
          </div>
        ))}
      </div>

      <div style={{ border: `1px solid ${S.border}`, borderRadius: 12, overflowX: "auto", background: "white" }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(180px, 0.9fr) minmax(260px, 1.3fr) 64px", background: P[50], borderBottom: `1px solid ${S.border}` }}>
          <div style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em" }}>Feature</div>
          <div style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em" }}>Benefit</div>
          <div style={{ padding: "10px 12px" }} />
        </div>
        {visibleItems.map((item, index) => (
          <div key={`feature-row-${index}`} style={{ display: "grid", gridTemplateColumns: "minmax(180px, 0.9fr) minmax(260px, 1.3fr) 64px", borderBottom: index === visibleItems.length - 1 ? "none" : `1px solid ${S.border}` }}>
            <input
              value={item.feature}
              onChange={e => updateItem(index, "feature", e.target.value)}
              placeholder="Feature name"
              style={{ border: "none", padding: "12px", fontSize: 13, color: S.text, outline: "none", fontFamily: "inherit" }}
            />
            <input
              value={item.benefit}
              onChange={e => updateItem(index, "benefit", e.target.value)}
              placeholder="Customer benefit"
              style={{ border: "none", borderLeft: `1px solid ${S.border}`, padding: "12px", fontSize: 13, color: S.text, outline: "none", fontFamily: "inherit" }}
            />
            <button
              onClick={() => removeItem(index)}
              disabled={visibleItems.length === 1 && !item.feature && !item.benefit}
              style={{
                border: "none",
                borderLeft: `1px solid ${S.border}`,
                background: "transparent",
                color: visibleItems.length === 1 && !item.feature && !item.benefit ? S.light : S.muted,
                cursor: visibleItems.length === 1 && !item.feature && !item.benefit ? "default" : "pointer",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "inherit",
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CompetitiveComparisonTable({ items, onChange }) {
  const rows = items?.length ? items : [
    { category: "Ease of use", ourProduct: "", competitorOne: "", competitorTwo: "" },
    { category: "AI quality", ourProduct: "", competitorOne: "", competitorTwo: "" },
  ];

  const updateRow = (index, key, value) => {
    onChange(rows.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)));
  };

  const addRow = () => {
    onChange([
      ...rows,
      { category: "", ourProduct: "", competitorOne: "", competitorTwo: "" },
    ]);
  };

  const removeRow = index => {
    onChange(rows.filter((_, rowIndex) => rowIndex !== index));
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    border: "none",
    background: "transparent",
    color: S.text,
    fontSize: 13,
    fontFamily: "inherit",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div style={{
      background: "linear-gradient(180deg, #F8F7FF 0%, #F1EFFF 100%)",
      border: `1px solid ${S.border}`,
      borderRadius: 14,
      padding: 16,
      minHeight: 320,
      minWidth: 0,
      overflow: "hidden",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: S.text }}>Competitive Comparison</div>
          <div style={{ fontSize: 11, color: S.muted, marginTop: 3 }}>Compare your product against the top 2 competitors across the proof areas that matter most.</div>
        </div>
        <button
          onClick={addRow}
          style={{
            border: "none",
            background: P[600],
            color: "white",
            borderRadius: 10,
            padding: "8px 12px",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          + Add Row
        </button>
      </div>

      <div style={{ border: `1px solid ${S.border}`, borderRadius: 12, overflowX: "auto", background: "white" }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(160px, 0.95fr) minmax(180px, 1fr) minmax(180px, 1fr) minmax(180px, 1fr) 64px", background: P[50], borderBottom: `1px solid ${S.border}` }}>
          <div style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em" }}>Category</div>
          <div style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em" }}>Your Product</div>
          <div style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em" }}>Competitor 1</div>
          <div style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em" }}>Competitor 2</div>
          <div style={{ padding: "10px 12px" }} />
        </div>
        {rows.map((row, index) => (
          <div key={`competitive-row-${index}`} style={{ display: "grid", gridTemplateColumns: "minmax(160px, 0.95fr) minmax(180px, 1fr) minmax(180px, 1fr) minmax(180px, 1fr) 64px", borderBottom: index === rows.length - 1 ? "none" : `1px solid ${S.border}` }}>
            <input
              value={row.category}
              onChange={e => updateRow(index, "category", e.target.value)}
              placeholder="Pricing, onboarding, analytics..."
              style={{ ...inputStyle, borderRight: `1px solid ${S.border}` }}
            />
            <input
              value={row.ourProduct}
              onChange={e => updateRow(index, "ourProduct", e.target.value)}
              placeholder="How you compare"
              style={{ ...inputStyle, borderRight: `1px solid ${S.border}` }}
            />
            <input
              value={row.competitorOne}
              onChange={e => updateRow(index, "competitorOne", e.target.value)}
              placeholder="Top competitor 1"
              style={{ ...inputStyle, borderRight: `1px solid ${S.border}` }}
            />
            <input
              value={row.competitorTwo}
              onChange={e => updateRow(index, "competitorTwo", e.target.value)}
              placeholder="Top competitor 2"
              style={{ ...inputStyle, borderRight: `1px solid ${S.border}` }}
            />
            <button
              onClick={() => removeRow(index)}
              style={{
                border: "none",
                background: "transparent",
                color: P[600],
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function TaglineStudio({ tagline, taglineOptions, onTaglineChange, onOptionsChange, prompt }) {
  const [loading, setLoading] = useState(false);

  async function generateOptions() {
    if (!prompt?.trim() || loading) return;
    setLoading(true);
    onOptionsChange(await callClaude(prompt));
    setLoading(false);
  }

  return (
    <div style={{
      background: "linear-gradient(180deg, #F8F7FF 0%, #F1EFFF 100%)",
      border: `1px solid ${S.border}`,
      borderRadius: 14,
      padding: 16,
      minHeight: 220,
      minWidth: 0,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      gap: 14,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: S.text }}>Tagline + Tagline Options</div>
        <button
          onClick={generateOptions}
          disabled={!prompt?.trim() || loading}
          style={{
            border: `1px solid ${P[400]}`,
            background: loading ? P[50] : "white",
            color: P[600],
            borderRadius: 20,
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
            cursor: !prompt?.trim() || loading ? "default" : "pointer",
            fontFamily: "inherit",
            opacity: !prompt?.trim() ? 0.45 : 1,
          }}
        >
          {loading ? "..." : "Generate Options"}
        </button>
      </div>

      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Tagline</div>
        <textarea
          value={tagline}
          onChange={e => onTaglineChange(e.target.value)}
          placeholder="A memorable 3-8 word tagline"
          rows={2}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "10px 12px",
            fontSize: 13,
            fontFamily: "inherit",
            lineHeight: 1.5,
            border: `1px solid ${S.border}`,
            borderRadius: 10,
            background: "white",
            color: S.text,
            resize: "none",
            outline: "none",
          }}
        />
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: P[800], textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Tagline Options</div>
        <textarea
          value={taglineOptions}
          onChange={e => onOptionsChange(e.target.value)}
          placeholder="Generated tagline options will appear here..."
          rows={6}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "10px 12px",
            fontSize: 13,
            fontFamily: "inherit",
            lineHeight: 1.55,
            border: `1px solid ${S.border}`,
            borderRadius: 10,
            background: "white",
            color: S.text,
            resize: "none",
            outline: "none",
            minHeight: 120,
          }}
        />
      </div>
    </div>
  );
}

function WorkspaceTile({ title, layout, onDragStart, onResizeStart, children }) {
  return (
    <div
      style={{
        position: "absolute",
        left: `${layout.x}%`,
        top: layout.y,
        width: `${layout.w}%`,
        height: layout.h,
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      <div style={{
        position: "relative",
        height: "100%",
        background: S.card,
        border: `1px solid ${S.border}`,
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 1px 0 rgba(38, 33, 92, 0.03)",
      }}>
        <button
          onPointerDown={onDragStart}
          title={`Drag ${title}`}
          style={{
            position: "absolute",
            top: 10,
            right: 12,
            border: "none",
            background: "transparent",
            color: S.light,
            cursor: "grab",
            fontSize: 18,
            lineHeight: 1,
            padding: 4,
            zIndex: 2,
          }}
        >
          ⋮⋮
        </button>
        <div style={{ height: "100%", overflow: "auto", padding: 0 }}>
          {children}
        </div>
        <button
          onPointerDown={onResizeStart}
          title={`Resize ${title}`}
          style={{
            position: "absolute",
            right: 6,
            bottom: 6,
            width: 18,
            height: 18,
            border: "none",
            background: "transparent",
            cursor: "nwse-resize",
            color: P[400],
            fontSize: 14,
            lineHeight: 1,
            padding: 0,
            zIndex: 2,
          }}
        >
          ◢
        </button>
      </div>
    </div>
  );
}

function WorkspaceCanvas({ compact, layout, setLayout, tiles, tileLimits = {}, minHeight = 720 }) {
  const workspaceRef = useRef(null);
  const interactionRef = useRef(null);

  useEffect(() => {
    if (compact || !layout || !setLayout) return undefined;

    function handlePointerMove(event) {
      const state = interactionRef.current;
      const rect = workspaceRef.current?.getBoundingClientRect();
      if (!state || !rect) return;

      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      const deltaXPercent = (dx / rect.width) * 100;

      setLayout(prev => {
        const current = prev[state.id];
        const limits = tileLimits[state.id] || DEFAULT_TILE_LIMITS;
        if (!current) return prev;

        if (state.mode === "drag") {
          const nextX = Math.max(0, Math.min(100 - current.w, state.startLayout.x + deltaXPercent));
          const nextY = Math.max(0, state.startLayout.y + dy);
          return {
            ...prev,
            [state.id]: { ...current, x: nextX, y: nextY },
          };
        }

        const nextW = Math.max(limits.minW, Math.min(100 - state.startLayout.x, state.startLayout.w + deltaXPercent));
        const nextH = Math.max(limits.minH, state.startLayout.h + dy);
        return {
          ...prev,
          [state.id]: { ...current, w: nextW, h: nextH },
        };
      });
    }

    function handlePointerUp() {
      interactionRef.current = null;
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [compact, layout, setLayout, tileLimits]);

  if (compact || !layout || !setLayout) {
    return (
      <div style={{ display: "grid", gap: 14 }}>
        {tiles.map(tile => (
          <div key={tile.id}>{tile.render()}</div>
        ))}
      </div>
    );
  }

  function startInteraction(id, mode) {
    return event => {
      event.preventDefault();
      interactionRef.current = {
        id,
        mode,
        startX: event.clientX,
        startY: event.clientY,
        startLayout: { ...layout[id] },
      };
    };
  }

  const workspaceHeight = Math.max(...Object.values(layout).map(item => item.y + item.h), minHeight) + 16;

  return (
    <div
      ref={workspaceRef}
      style={{
        position: "relative",
        minHeight: workspaceHeight,
        border: `1px dashed ${P[200]}`,
        borderRadius: 18,
        background: "linear-gradient(180deg, rgba(238, 237, 254, 0.45) 0%, rgba(244, 243, 255, 0.85) 100%)",
        padding: 8,
      }}
    >
      {tiles.map(tile => (
        <WorkspaceTile
          key={tile.id}
          title={tile.title}
          layout={layout[tile.id]}
          onDragStart={startInteraction(tile.id, "drag")}
          onResizeStart={startInteraction(tile.id, "resize")}
        >
          {tile.render(layout[tile.id])}
        </WorkspaceTile>
      ))}
      <div style={{ position: "absolute", right: 14, bottom: 10, fontSize: 11, color: S.muted }}>
        Drag tiles by the dotted handle and resize from the bottom-right corner.
      </div>
    </div>
  );
}

function GenBlock({ label, prompt }) {
  const [out, setOut] = useState("");
  const [loading, setLoading] = useState(false);
  async function go() {
    if (!prompt?.trim() || loading) return;
    setLoading(true);
    setOut(await callClaude(prompt));
    setLoading(false);
  }
  return (
    <div style={{ marginBottom: 16, border: `1px solid ${S.border}`, borderRadius: 10, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 14px", background: P[50] }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: P[800] }}>{label}</span>
        <button onClick={go} disabled={loading || !prompt?.trim()} style={{
          fontSize: 11, padding: "3px 12px", borderRadius: 20,
          border: `1px solid ${P[400]}`, background: "white",
          color: P[600], cursor: "pointer", fontWeight: 500, opacity: !prompt?.trim() ? 0.4 : 1,
        }}>
          {loading ? "Generating..." : "✦ Generate"}
        </button>
      </div>
      {out && <div style={{ padding: "10px 14px", fontSize: 13, lineHeight: 1.6, color: S.text, background: "white", whiteSpace: "pre-wrap" }}>{out}</div>}
    </div>
  );
}

function ProductPanel({ d, set, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const tiles = [
    {
      id: "problem",
      title: "Core Problem",
      render: tile => <CanvasField label="Core Problem" value={d.problem} onChange={u("problem")} placeholder="Describe the core problem your product solves..." rows={5} minHeight={Math.max(170, (tile?.h || 170) - 34)} accent="linear-gradient(180deg, #F6F4FF 0%, #F0EEFF 100%)" />,
    },
    {
      id: "problemStatement",
      title: "Problem Statement",
      render: tile => <CanvasField label="Problem Statement" value={d.problemStatement} onChange={u("problemStatement")} placeholder="Summarize the problem in one sharp statement..." rows={4} minHeight={Math.max(150, (tile?.h || 150) - 34)} />,
    },
    {
      id: "solution",
      title: "Solution",
      render: tile => <CanvasField label="Solution" value={d.solution} onChange={u("solution")} placeholder="Describe how your product solves the problem..." rows={6} minHeight={Math.max(180, (tile?.h || 180) - 34)} accent="#F8F7FF" />,
    },
    {
      id: "audience",
      title: "Audience (Who Is It For)",
      render: tile => <CanvasField label="Audience (Who Is It For)" value={d.audience} onChange={u("audience")} placeholder="Describe your main target audience..." rows={5} minHeight={Math.max(180, (tile?.h || 180) - 34)} accent="#F3F1FF" />,
    },
    {
      id: "diff",
      title: "Product Differentiation",
      render: tile => <CanvasField label="Product Differentiation" value={d.diff} onChange={u("diff")} placeholder="Define your product's unique advantages..." rows={4} minHeight={Math.max(150, (tile?.h || 150) - 34)} />,
    },
  ];

  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={680} />;
}

function CapabilitiesPanel({ d, set, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const featureBenefitText = (d.featureBenefits || [])
    .map(item => `${item.feature}: ${item.benefit}`)
    .filter(Boolean)
    .join("; ");
  const tiles = [
    {
      id: "features",
      title: "Core Features",
      render: tile => <CanvasField label="Core Features" value={d.features} onChange={u("features")} placeholder="Write the headline story for your feature set..." rows={4} minHeight={Math.max(150, (tile?.h || 150) - 34)} accent="linear-gradient(180deg, #F6F4FF 0%, #F0EEFF 100%)" />,
    },
    {
      id: "integrations",
      title: "Integrations",
      render: tile => <CanvasField label="Integrations" value={d.integrations} onChange={u("integrations")} placeholder="What does your product connect with?" rows={5} minHeight={Math.max(170, (tile?.h || 170) - 34)} accent="#F8F7FF" />,
    },
    {
      id: "featureBenefits",
      title: "Feature + Benefit",
      render: () => <FeatureBenefitTable items={d.featureBenefits || []} onChange={u("featureBenefits")} />,
    },
    {
      id: "summary",
      title: "Capabilities Summary",
      render: () => <GenBlock label="Capabilities Summary" prompt={d.features || featureBenefitText || d.integrations ? `Write a compelling capabilities summary. Core features: ${d.features}. Feature benefits: ${featureBenefitText}. Integrations: ${d.integrations}. 3-4 sentences.` : ""} />,
    },
  ];

  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} tileLimits={CAP_TILE_LIMITS} minHeight={720} />;
}

function CompetitivePanel({ d, set, pd, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const comparisonSummary = (d.comparisonRows || [])
    .map(row => `${row.category}: us ${row.ourProduct}, competitor 1 ${row.competitorOne}, competitor 2 ${row.competitorTwo}`)
    .filter(Boolean)
    .join("; ");
  const tiles = [
    { id: "competitors", title: "Main Competitors", render: tile => <CanvasField label="Main Competitors" value={d.competitors} onChange={u("competitors")} placeholder="Who are your top 2 competitors and why are they relevant?" rows={3} minHeight={Math.max(140, (tile?.h || 140) - 34)} /> },
    { id: "comparison", title: "Competitive Comparison", render: () => <CompetitiveComparisonTable items={d.comparisonRows || []} onChange={u("comparisonRows")} /> },
    { id: "differentiators", title: "Key Differentiators", render: tile => <CanvasField label="Key Differentiators" value={d.differentiators} onChange={u("differentiators")} placeholder="What 3-5 things make your product meaningfully different?" rows={5} minHeight={Math.max(160, (tile?.h || 160) - 34)} accent="#F8F7FF" /> },
    { id: "proofPoints", title: "Proof Points", render: tile => <CanvasField label="Proof Points" value={d.proofPoints} onChange={u("proofPoints")} placeholder="Customer evidence, outcomes, benchmarks, or examples that back up your claims..." rows={4} minHeight={Math.max(150, (tile?.h || 150) - 34)} /> },
    { id: "battleCard", title: "Battle Card", render: () => <GenBlock label="Battle Card" prompt={d.competitors || d.differentiators || comparisonSummary ? `Create a sales battle card. Product problem: "${pd.problem}". Competitors: ${d.competitors}. Key differentiators: ${d.differentiators}. Proof points: ${d.proofPoints}. Competitive comparison: ${comparisonSummary}. Include win themes, objection handling, and when not to compete.` : ""} /> },
  ];
  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={580} />;
}

function PositioningPanel({ d, set, pd, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const tiles = [
    { id: "statement", title: "Positioning Statement", render: tile => <CanvasField label="Positioning Statement (Geoffrey Moore Style)" value={d.statement} onChange={u("statement")} placeholder="For [target customer] who [statement of need or opportunity], [product name] is a [product category] that [key benefit]. Unlike [primary competitive alternative], [product name] [primary differentiation]." rows={6} minHeight={Math.max(190, (tile?.h || 190) - 34)} accent="#F8F7FF" /> },
    { id: "valueProp", title: "Value Proposition", render: tile => <CanvasField label="Value Proposition" value={d.valueProp} onChange={u("valueProp")} placeholder="Summarize the core promise and business value your product delivers..." rows={5} minHeight={Math.max(160, (tile?.h || 160) - 34)} /> },
    { id: "tagline", title: "Tagline + Options", render: () => <TaglineStudio tagline={d.tagline} taglineOptions={d.taglineOptions} onTaglineChange={u("tagline")} onOptionsChange={u("taglineOptions")} prompt={pd.problem || d.valueProp ? `Generate 5 distinct tagline options for this product. Problem: ${pd.problem}. Value proposition: ${d.valueProp}. Keep each option 3-8 words and make them punchy.` : ""} /> },
    { id: "keyValue", title: "Key Value", render: tile => <CanvasField label="Key Value" value={d.keyValue} onChange={u("keyValue")} placeholder="List the most important customer or business value outcomes in short, clear terms..." rows={4} minHeight={Math.max(140, (tile?.h || 140) - 34)} accent="#F3F1FF" /> },
  ];
  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={520} />;
}

function MessagingPanel({ d, set, pd, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const tiles = [
    { id: "headline", title: "Headline Message", render: tile => <CanvasField label="Headline Message" value={d.headline} onChange={u("headline")} placeholder="Your primary hero message..." rows={3} minHeight={Math.max(140, (tile?.h || 140) - 34)} /> },
    { id: "pillars", title: "Messaging Pillars", render: tile => <CanvasField label="Messaging Pillars" value={d.pillars} onChange={u("pillars")} placeholder="3-4 core messages that support your headline..." rows={5} minHeight={Math.max(180, (tile?.h || 180) - 34)} accent="#F8F7FF" /> },
    { id: "elevator", title: "Elevator Pitch", render: tile => <CanvasField label="Elevator Pitch" value={d.elevator} onChange={u("elevator")} placeholder="30-second verbal pitch..." rows={4} minHeight={Math.max(150, (tile?.h || 150) - 34)} /> },
    { id: "framework", title: "Full Messaging Framework", render: () => <GenBlock label="Full Messaging Framework" prompt={pd.problem ? `Create a messaging framework: 1) Bold headline (10 words max), 2) Three pillars with proof points, 3) Elevator pitch (2 sentences). Context: ${pd.problem}, Audience: ${pd.audience}` : ""} /> },
  ];
  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={460} />;
}

function AudiencePanel({ d, set, pd, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const tiles = [
    { id: "primary", title: "Primary Persona", render: tile => <CanvasField label="Primary Persona" value={d.primary} onChange={u("primary")} placeholder="Job title, company size, key pain points, goals..." rows={6} minHeight={Math.max(200, (tile?.h || 200) - 34)} /> },
    { id: "secondary", title: "Secondary Persona", render: tile => <CanvasField label="Secondary Persona" value={d.secondary} onChange={u("secondary")} placeholder="Additional buyer or influencer persona..." rows={4} minHeight={Math.max(130, (tile?.h || 130) - 34)} accent="#F8F7FF" /> },
    { id: "persona", title: "Detailed Buyer Persona", render: () => <GenBlock label="Detailed Buyer Persona" prompt={pd.audience ? `Create a buyer persona for: ${pd.audience}. Include: name/title, day-in-the-life challenge, what they care about (3 things), key objections, how they discover tools.` : ""} /> },
  ];
  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={470} />;
}

function StrategyPanel({ d, set, pd, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const tiles = [
    { id: "goal", title: "Launch Goal", render: tile => <CanvasField label="Launch Goal" value={d.goal} onChange={u("goal")} placeholder="Success at 30/60/90 days..." rows={4} minHeight={Math.max(130, (tile?.h || 130) - 34)} /> },
    { id: "icp", title: "ICP Definition", render: tile => <CanvasField label="ICP Definition" value={d.icp} onChange={u("icp")} placeholder="Ideal Customer Profile - be specific..." rows={4} minHeight={Math.max(150, (tile?.h || 150) - 34)} accent="#F8F7FF" /> },
    { id: "channels", title: "Channels", render: tile => <CanvasField label="Channels" value={d.channels} onChange={u("channels")} placeholder="Where and how will you reach buyers?" rows={4} minHeight={Math.max(150, (tile?.h || 150) - 34)} /> },
    { id: "brief", title: "GTM Strategy Brief", render: () => <GenBlock label="GTM Strategy Brief" prompt={pd.problem ? `Write a GTM strategy brief. Product: ${pd.problem}, Audience: ${pd.audience}, Goal: ${d.goal}, ICP: ${d.icp}. Include: launch motion, top 3 tactics, key metrics, 90-day milestone.` : ""} /> },
  ];
  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={410} />;
}

function StoryPanel({ d, set, pd, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const tiles = [
    { id: "origin", title: "Origin Story", render: tile => <CanvasField label="Origin Story" value={d.origin} onChange={u("origin")} placeholder="Why does this product exist?" rows={4} minHeight={Math.max(130, (tile?.h || 130) - 34)} /> },
    { id: "customer", title: "Customer Story", render: tile => <CanvasField label="Customer Story" value={d.customer} onChange={u("customer")} placeholder="A concrete before/after customer win..." rows={6} minHeight={Math.max(180, (tile?.h || 180) - 34)} accent="#F8F7FF" /> },
    { id: "demo", title: "Demo Narrative", render: tile => <CanvasField label="Demo Narrative" value={d.demo} onChange={u("demo")} placeholder="The story you tell during a product demo..." rows={4} minHeight={Math.max(130, (tile?.h || 130) - 34)} /> },
    { id: "arc", title: "Launch Story Arc", render: () => <GenBlock label="Launch Story Arc" prompt={pd.problem ? `Write a product launch story arc covering: The Problem, The Insight, The Solution, The Proof, The Vision. Context: ${pd.problem}. 3-4 sentences per section.` : ""} /> },
  ];
  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={470} />;
}

function AssetsPanel({ d, set, pd, compact = false, layout, setLayout }) {
  const u = k => v => set(p => ({ ...p, [k]: v }));
  const ctx = `${pd.problem} for ${pd.audience}`;
  const tiles = [
    { id: "notes", title: "Asset Notes", render: tile => <CanvasField label="Asset Notes" value={d.notes} onChange={u("notes")} placeholder="What marketing assets are planned or needed?" rows={4} minHeight={Math.max(130, (tile?.h || 130) - 34)} /> },
    { id: "linkedin", title: "LinkedIn Launch Post", render: () => <GenBlock label="LinkedIn Launch Post" prompt={pd.problem ? `Write a LinkedIn launch post for: ${ctx}. Hook opener, 3-4 short paragraphs, clear CTA. ~150 words.` : ""} /> },
    { id: "email", title: "Email Hook", render: () => <GenBlock label="Email Hook" prompt={pd.problem ? `Write a cold outbound email for: ${ctx}. Subject line (7 words max) + 3-sentence body. Pain-focused, low-friction CTA.` : ""} /> },
    { id: "press", title: "Press Release Lead", render: () => <GenBlock label="Press Release Lead" prompt={pd.problem ? `Write the first two paragraphs of a press release for: ${ctx}. AP style. Lead with news hook and business impact.` : ""} /> },
  ];
  return <WorkspaceCanvas compact={compact} layout={layout} setLayout={setLayout} tiles={tiles} minHeight={390} />;
}

function AlignmentPanel({ d, set, compact = false }) {
  return <FeedbackDashboard {...d} />;
}

function AnalyticsPanel({ d, set, compact = false }) {
  return (
    <div style={{ display: "grid", gap: 22 }}>
      <NarrativeImpact narrativePeriod={d.narrativePeriod} performance={d.performance} />
      <MarketSignals signals={d.feedbackSignals} />
    </div>
  );
}

function ConfidencePanel({ d, set, compact = false }) {
  return (
    <div style={{ display: "grid", gap: 22 }}>
      <ConfidenceScoreCard factors={d.factors} score={d.confidenceScore} decisionNotes={d.decisionNotes} />
      <NarrativeHealth metrics={d.narrativeHealth} />
      <AlignmentScore alignment={d.alignment} />
      <AIInsights context={d.aiContext} />
    </div>
  );
}

const NAV = [
  { group: "Product Truth", icon: "⬡", items: [
    { id: "product", label: "Product", icon: "⬡" },
    { id: "capabilities", label: "Capabilities", icon: "≡" },
    { id: "competitive", label: "Competitive Intelligence", icon: "⊞" },
  ]},
  { group: "Narrative", icon: "◈", items: [
    { id: "positioning", label: "Positioning", icon: "◈" },
    { id: "messaging", label: "Messaging", icon: "≡" },
    { id: "audience", label: "Audience", icon: "⊙" },
  ]},
  { group: "GTM Readiness", icon: "◎", items: [
    { id: "strategy", label: "GTM Strategy", icon: "◎" },
    { id: "story", label: "Story", icon: "≡" },
    { id: "assets", label: "Assets", icon: "≡" },
  ]},
  { group: "Feedback", icon: "◉", items: [
    { id: "alignment", label: "Alignment", icon: "◈" },
    { id: "analytics", label: "Analytics", icon: "◔" },
    { id: "confidence", label: "Confidence Scoring", icon: "◌" },
  ]},
];

function AppTabsHeader({ screen, onChange }) {
  const tabs = [
    { id: "workspace", label: "Loop" },
    { id: "intelligence", label: "Narrative Intelligence" },
    { id: "brand", label: "Brand Guideline" },
    { id: "community", label: "Community" },
  ];

  return (
    <div style={{
      position: "sticky",
      top: 0,
      zIndex: 20,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 20,
      padding: "14px 24px",
      background: "rgba(255,255,255,0.94)",
      borderBottom: `1px solid ${S.border}`,
      backdropFilter: "blur(10px)",
    }}>
      <button
        onClick={() => onChange("landing")}
        style={{
          border: "none",
          background: "none",
          padding: 0,
          cursor: "pointer",
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          color: P[800],
          fontFamily: "inherit",
        }}
      >
        LOOP
      </button>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: 6,
        background: S.sidebar,
        border: `1px solid ${S.border}`,
        borderRadius: 16,
        flexWrap: "wrap",
      }}>
        {tabs.map(tab => {
          const active = screen === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              style={{
                border: "none",
                background: active ? "white" : "transparent",
                color: active ? P[600] : S.muted,
                borderRadius: 12,
                padding: "10px 16px",
                fontSize: 14,
                fontWeight: active ? 700 : 500,
                cursor: "pointer",
                fontFamily: "inherit",
                boxShadow: active ? "0 1px 0 rgba(38, 33, 92, 0.05)" : "none",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <button
        style={{
          border: `1px solid ${S.border}`,
          background: "white",
          color: S.text,
          borderRadius: 12,
          padding: "10px 16px",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        Log In
      </button>
    </div>
  );
}

function LandingPage({ onOpenWorkspace }) {
  return (
    <div style={{ padding: "40px 28px 56px", background: "linear-gradient(180deg, #F8F7FF 0%, #F4F3FF 100%)" }}>
      <div style={{
        maxWidth: 1320,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1.1fr) minmax(340px, 0.9fr)",
        gap: 24,
        alignItems: "stretch",
      }}>
        <div style={{
          background: "linear-gradient(135deg, #FFFFFF 0%, #F1EFFF 100%)",
          border: `1px solid ${S.border}`,
          borderRadius: 28,
          padding: "40px 38px",
          minHeight: 440,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 18px 40px rgba(83, 74, 183, 0.08)",
        }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 999, background: P[50], color: P[600], fontSize: 12, fontWeight: 700, marginBottom: 20 }}>
              Workspace OS
            </div>
            <h1 style={{ margin: 0, fontSize: 54, lineHeight: 1.02, letterSpacing: "-0.06em", color: P[900], maxWidth: 760 }}>
              Build product truth, narrative, and go-to-market clarity in one place.
            </h1>
            <p style={{ margin: "20px 0 0", maxWidth: 640, fontSize: 18, lineHeight: 1.6, color: S.muted }}>
              Loop gives teams a shared canvas for product truth, capabilities, competitive intelligence, messaging, and launch readiness before execution begins.
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 28 }}>
            <button
              onClick={onOpenWorkspace}
              style={{
                border: "none",
                background: P[600],
                color: "white",
                borderRadius: 14,
                padding: "14px 20px",
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Open Loop Workspace
            </button>
            <div style={{ display: "inline-flex", alignItems: "center", padding: "14px 16px", borderRadius: 14, background: "white", border: `1px solid ${S.border}`, fontSize: 14, color: S.text }}>
              Product Truth, Narrative, and GTM Readiness
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gap: 18 }}>
          <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 24, padding: 24, boxShadow: "0 12px 28px rgba(83, 74, 183, 0.06)" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: P[600], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Inside Loop</div>
            <div style={{ display: "grid", gap: 12 }}>
              {[
                ["Product Truth", "Capture the core problem, solution, audience, and differentiation."],
                ["Competitive Intelligence", "Compare top competitors, proof points, and differentiators."],
                ["Narrative", "Shape positioning, value proposition, messaging, and story."],
                ["GTM Readiness", "Bring strategy, launch materials, and execution planning together."],
              ].map(([title, text]) => (
                <div key={title} style={{ padding: "14px 16px", borderRadius: 16, background: S.bg, border: `1px solid ${S.border}` }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: S.text, marginBottom: 4 }}>{title}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.55, color: S.muted }}>{text}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: "linear-gradient(135deg, #534AB7 0%, #7F77DD 100%)", borderRadius: 24, padding: 24, color: "white", minHeight: 160 }}>
            <div style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", opacity: 0.78, marginBottom: 10 }}>Start Here</div>
            <div style={{ fontSize: 24, lineHeight: 1.2, fontWeight: 700, maxWidth: 360 }}>
              Enter the workspace and shape the system your team will align around.
            </div>
            <button
              onClick={onOpenWorkspace}
              style={{
                marginTop: 18,
                border: "none",
                background: "white",
                color: P[600],
                borderRadius: 12,
                padding: "12px 16px",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Go to Workspace
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandGuidelinePage({ brand, setBrand }) {
  const toneOptions = ["Professional", "Friendly", "Bold", "Minimalist", "Playful", "Technical", "Empathetic"];
  const fontOptions = ["Sora", "Space Grotesk", "DM Sans", "Manrope", "Outfit", "Merriweather"];

  const toggleTone = tone => {
    setBrand(prev => ({
      ...prev,
      tones: prev.tones.includes(tone) ? prev.tones.filter(item => item !== tone) : [...prev.tones, tone],
    }));
  };

  const updateColor = (index, key, value) => {
    setBrand(prev => ({
      ...prev,
      colors: prev.colors.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item)),
    }));
  };

  const addColor = () => {
    setBrand(prev => ({
      ...prev,
      colors: [...prev.colors, { label: `Color ${prev.colors.length + 1}`, value: "#F7B8D8" }],
    }));
  };

  return (
    <div style={{ padding: "34px 28px 56px", background: "linear-gradient(180deg, #FBFAFF 0%, #F4F3FF 100%)" }}>
      <div style={{ maxWidth: 1360, margin: "0 auto", display: "grid", gridTemplateColumns: "minmax(0, 1.15fr) 340px", gap: 22, alignItems: "start" }}>
        <div style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #FCFBFF 100%)", border: `1px solid ${S.border}`, borderRadius: 28, overflow: "hidden", boxShadow: "0 18px 44px rgba(83, 74, 183, 0.08)" }}>
          <div style={{ padding: "28px 30px 18px", borderBottom: `1px solid ${S.border}`, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: 18, background: "linear-gradient(135deg, #D9D5FF 0%, #F8D8E8 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: P[800] }}>
              ◇
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 32, lineHeight: 1.05, letterSpacing: "-0.04em", color: P[900] }}>Brand Guidelines</h1>
              <p style={{ margin: "6px 0 0", fontSize: 15, color: S.muted }}>Identity and voice of your product, shaped into a calm, usable system.</p>
            </div>
          </div>

          <div style={{ padding: 30, display: "grid", gap: 24 }}>
            <div style={{ background: "linear-gradient(135deg, #F6F3FF 0%, #FFF6FB 100%)", border: `1px solid ${S.border}`, borderRadius: 22, padding: 22 }}>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 260px", gap: 18, alignItems: "start" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Brand Tagline</div>
                  <input
                    value={brand.tagline}
                    onChange={e => setBrand(prev => ({ ...prev, tagline: e.target.value }))}
                    placeholder="Your brand's memorable phrase..."
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "14px 16px",
                      borderRadius: 16,
                      border: `1px solid ${S.border}`,
                      background: "white",
                      fontSize: 18,
                      color: S.text,
                      outline: "none",
                      fontFamily: "inherit",
                    }}
                  />
                </div>
                <div style={{ background: "rgba(255,255,255,0.75)", border: `1px solid ${S.border}`, borderRadius: 18, padding: 16 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Live Snapshot</div>
                  <div style={{ fontSize: 22, lineHeight: 1.2, fontWeight: 700, color: P[900] }}>{brand.tagline || "Your brand phrase lives here."}</div>
                  <div style={{ marginTop: 10, fontSize: 13, lineHeight: 1.55, color: S.muted }}>
                    {brand.tones.length ? `${brand.tones.slice(0, 3).join(" • ")} voice` : "Choose a tone profile to shape how the brand feels."}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 320px", gap: 22, alignItems: "start" }}>
              <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 22, padding: 22 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Tone of Voice</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  {toneOptions.map(tone => {
                    const active = brand.tones.includes(tone);
                    return (
                      <button
                        key={tone}
                        onClick={() => toggleTone(tone)}
                        style={{
                          border: `1px solid ${active ? P[400] : S.border}`,
                          background: active ? P[50] : "white",
                          color: active ? P[700] : S.muted,
                          borderRadius: 999,
                          padding: "10px 14px",
                          fontSize: 14,
                          fontWeight: active ? 700 : 500,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          boxShadow: active ? "0 6px 18px rgba(127, 119, 221, 0.12)" : "none",
                        }}
                      >
                        {tone}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ background: "linear-gradient(135deg, #FFF9ED 0%, #FFF1D6 100%)", border: `1px solid #F2D7A7`, borderRadius: 22, padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#A76B00", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Voice Feel</div>
                <div style={{ fontSize: 15, lineHeight: 1.7, color: "#7A5A1A" }}>
                  {brand.tones.length ? `This brand feels ${brand.tones.join(", ").toLowerCase()}.` : "Select 2-4 tones to define how the brand should sound across touchpoints."}
                </div>
              </div>
            </div>

            <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 22, padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em" }}>Color Palette</div>
                <button
                  onClick={addColor}
                  style={{
                    border: `1px dashed ${P[200]}`,
                    background: P[50],
                    color: P[600],
                    borderRadius: 12,
                    padding: "8px 14px",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  + Add
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                {brand.colors.map((color, index) => (
                  <div key={`${color.label}-${index}`} style={{ display: "grid", gridTemplateColumns: "40px minmax(0, 1fr) 120px", gap: 10, alignItems: "center", padding: 12, borderRadius: 16, background: S.bg, border: `1px solid ${S.border}` }}>
                    <input
                      type="color"
                      value={color.value}
                      onChange={e => updateColor(index, "value", e.target.value)}
                      style={{ width: 40, height: 40, border: "none", background: "transparent", padding: 0, cursor: "pointer" }}
                    />
                    <input
                      value={color.label}
                      onChange={e => updateColor(index, "label", e.target.value)}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "10px 12px",
                        borderRadius: 12,
                        border: `1px solid ${S.border}`,
                        background: "white",
                        fontSize: 14,
                        color: S.text,
                        outline: "none",
                        fontFamily: "inherit",
                      }}
                    />
                    <div style={{ fontSize: 13, fontWeight: 700, color: S.muted }}>{color.value.toUpperCase()}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 22 }}>
              <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 22, padding: 22 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Heading Font</div>
                <select
                  value={brand.headingFont}
                  onChange={e => setBrand(prev => ({ ...prev, headingFont: e.target.value }))}
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: 16,
                    border: `1px solid ${S.border}`,
                    background: S.bg,
                    fontSize: 16,
                    color: S.text,
                    outline: "none",
                    fontFamily: "inherit",
                  }}
                >
                  {fontOptions.map(option => <option key={option}>{option}</option>)}
                </select>
              </div>
              <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 22, padding: 22 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Body Font</div>
                <select
                  value={brand.bodyFont}
                  onChange={e => setBrand(prev => ({ ...prev, bodyFont: e.target.value }))}
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: 16,
                    border: `1px solid ${S.border}`,
                    background: S.bg,
                    fontSize: 16,
                    color: S.text,
                    outline: "none",
                    fontFamily: "inherit",
                  }}
                >
                  {fontOptions.map(option => <option key={option}>{option}</option>)}
                </select>
              </div>
            </div>

            <div style={{ background: "linear-gradient(135deg, #F7F4FF 0%, #FFFFFF 100%)", border: `1px solid ${S.border}`, borderRadius: 22, padding: 22 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Logo</div>
              <label style={{ display: "grid", placeItems: "center", minHeight: 124, borderRadius: 18, border: `2px dashed ${P[200]}`, background: "rgba(255,255,255,0.8)", color: P[600], fontSize: 18, fontWeight: 600, cursor: "pointer" }}>
                <input type="file" accept=".png,.svg,.jpg,.jpeg" style={{ display: "none" }} onChange={e => setBrand(prev => ({ ...prev, logoName: e.target.files?.[0]?.name || "" }))} />
                <div style={{ textAlign: "center" }}>
                  <div>{brand.logoName || "Click to upload logo"}</div>
                  <div style={{ marginTop: 8, fontSize: 13, fontWeight: 500, color: S.muted }}>PNG, SVG, JPG</div>
                </div>
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 22 }}>
              <div style={{ background: "linear-gradient(135deg, #ECFFF3 0%, #F8FFFB 100%)", border: "1px solid #BFE8CF", borderRadius: 22, padding: 22 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#1A8D4B", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Do's</div>
                <textarea
                  value={brand.dos}
                  onChange={e => setBrand(prev => ({ ...prev, dos: e.target.value }))}
                  placeholder="e.g. Use active voice, lead with benefits..."
                  rows={6}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px 14px",
                    borderRadius: 16,
                    border: "1px solid #BFE8CF",
                    background: "rgba(255,255,255,0.82)",
                    fontSize: 15,
                    color: "#2D6841",
                    outline: "none",
                    resize: "vertical",
                    fontFamily: "inherit",
                    lineHeight: 1.6,
                  }}
                />
              </div>
              <div style={{ background: "linear-gradient(135deg, #FFF1F4 0%, #FFF9FA 100%)", border: "1px solid #F3C0CB", borderRadius: 22, padding: 22 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#D14363", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Don'ts</div>
                <textarea
                  value={brand.donts}
                  onChange={e => setBrand(prev => ({ ...prev, donts: e.target.value }))}
                  placeholder="e.g. Avoid jargon, never use passive voice..."
                  rows={6}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px 14px",
                    borderRadius: 16,
                    border: "1px solid #F3C0CB",
                    background: "rgba(255,255,255,0.82)",
                    fontSize: 15,
                    color: "#8F3C52",
                    outline: "none",
                    resize: "vertical",
                    fontFamily: "inherit",
                    lineHeight: 1.6,
                  }}
                />
              </div>
            </div>

            <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 22, padding: 22 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Legal Constraints</div>
              <textarea
                value={brand.legal}
                onChange={e => setBrand(prev => ({ ...prev, legal: e.target.value }))}
                placeholder="Trademarks, compliance requirements, restricted terminology..."
                rows={4}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px",
                  borderRadius: 16,
                  border: `1px solid ${S.border}`,
                  background: S.bg,
                  fontSize: 15,
                  color: S.text,
                  outline: "none",
                  resize: "vertical",
                  fontFamily: "inherit",
                  lineHeight: 1.6,
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gap: 18 }}>
          <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 24, padding: 22, boxShadow: "0 12px 30px rgba(83, 74, 183, 0.06)" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: P[600], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Brand Preview</div>
            <div style={{ borderRadius: 20, padding: 22, background: `linear-gradient(135deg, ${brand.colors[0]?.value || "#7F77DD"} 0%, ${brand.colors[1]?.value || "#F3C6E8"} 100%)`, color: "white", minHeight: 220 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.82 }}>Loop Brand</div>
              <div style={{ marginTop: 16, fontSize: 30, lineHeight: 1.1, fontWeight: 800 }}>{brand.tagline || "Your memorable phrase appears here."}</div>
              <div style={{ marginTop: 14, fontSize: 14, lineHeight: 1.6, opacity: 0.9 }}>
                {brand.tones.length ? `Tone: ${brand.tones.join(", ")}` : "Choose a tone mix to preview the brand personality."}
              </div>
            </div>
          </div>

          <div style={{ background: "linear-gradient(135deg, #FFF7E8 0%, #FFFDF5 100%)", border: "1px solid #F0DFC0", borderRadius: 24, padding: 22 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#AE7B10", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>System Check</div>
            <div style={{ display: "grid", gap: 10 }}>
              {[
                ["Tagline", !!brand.tagline],
                ["Tone Profile", brand.tones.length > 0],
                ["Palette", brand.colors.length >= 2],
                ["Typography", !!brand.headingFont && !!brand.bodyFont],
                ["Usage Guidance", !!brand.dos || !!brand.donts],
              ].map(([label, complete]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 14, color: S.text }}>
                  <span>{label}</span>
                  <span style={{ color: complete ? "#1A8D4B" : "#C38B21", fontWeight: 700 }}>{complete ? "Ready" : "Needs input"}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 24, padding: 22 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: P[600], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Quick Reminders</div>
            <div style={{ display: "grid", gap: 10 }}>
              {[
                "Keep the tone choices focused so the voice stays consistent.",
                "Use two to four core colors to avoid visual noise.",
                "Make the tagline short enough to remember and flexible enough to reuse.",
              ].map(note => (
                <div key={note} style={{ padding: "12px 14px", borderRadius: 16, background: S.bg, border: `1px solid ${S.border}`, fontSize: 14, lineHeight: 1.55, color: S.muted }}>
                  {note}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoPage({ title, eyebrow, description }) {
  return (
    <div style={{ padding: "40px 28px 56px" }}>
      <div style={{ maxWidth: 1320, margin: "0 auto" }}>
        <div style={{
          background: "linear-gradient(135deg, #FFFFFF 0%, #F1EFFF 100%)",
          border: `1px solid ${S.border}`,
          borderRadius: 28,
          padding: "36px 34px",
          minHeight: 320,
        }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: P[600], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>{eyebrow}</div>
          <h1 style={{ margin: 0, fontSize: 42, lineHeight: 1.08, letterSpacing: "-0.05em", color: P[900] }}>{title}</h1>
          <p style={{ margin: "16px 0 0", maxWidth: 760, fontSize: 17, lineHeight: 1.65, color: S.muted }}>{description}</p>
        </div>
      </div>
    </div>
  );
}

function WorkspaceAIPanel({
  collapsed,
  onToggle,
  activeLabel,
  activeSummary,
  aiTab,
  setAiTab,
  quickActions,
  onRunQuickAction,
  reviewItems,
  onOpenSection,
  onMarkReviewed,
  askPrompt,
  setAskPrompt,
  onAsk,
  askOutput,
  askLoading,
  chatDocked = false,
  chatDockWidth = 360,
}) {
  const [contextCollapsed, setContextCollapsed] = useState(false);
  const tabs = [
    { id: "changes", label: "Changes", count: reviewItems.length },
    { id: "review", label: "Review", count: reviewItems.filter(item => item.severity === "review").length },
  ];
  const conversationCard = (
    <div style={{ display: "grid", gridTemplateRows: "minmax(0, 1fr) auto", height: "100%", minHeight: 0, overflow: "hidden", background: "white" }}>
      <div style={{ minHeight: 0, overflowY: "auto", padding: "16px 16px 14px", display: "grid", gap: 10, alignContent: "start" }}>
        {!askOutput && (
          <div style={{ padding: "16px 16px", borderRadius: 16, background: S.bg, border: `1px solid ${S.border}` }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>AI Conversation</div>
            <div style={{ fontSize: 13, lineHeight: 1.7, color: S.muted }}>
              Ask AI about the current section, request refinements, or pressure-test the narrative from here.
            </div>
          </div>
        )}
        {askOutput && (
          <>
            <div style={{ justifySelf: "start", maxWidth: "96%", padding: "14px 14px", borderRadius: "18px 18px 18px 6px", background: S.bg, border: `1px solid ${S.border}` }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>AI Conversation</div>
              <div style={{ fontSize: 13, lineHeight: 1.7, color: S.muted }}>
                Ask AI about the current section, request refinements, or pressure-test the narrative from here.
              </div>
            </div>
            <div style={{ justifySelf: "end", maxWidth: "92%", padding: "12px 14px", borderRadius: "18px 18px 6px 18px", background: P[50], border: `1px solid ${S.border}`, fontSize: 13, lineHeight: 1.6, color: P[800] }}>
              {askPrompt}
            </div>
            <div style={{ justifySelf: "start", maxWidth: "96%", padding: "14px 14px", borderRadius: "18px 18px 18px 6px", background: "white", border: `1px solid ${S.border}`, fontSize: 13, lineHeight: 1.7, color: S.text }}>
              {askOutput}
            </div>
          </>
        )}
      </div>

      <div style={{ flexShrink: 0, borderTop: `1px solid ${S.border}`, padding: "14px 16px calc(18px + env(safe-area-inset-bottom, 0px))", background: "white" }}>
        <div style={{ display: "grid", gap: 10 }}>
          <textarea
            value={askPrompt}
            onChange={e => setAskPrompt(e.target.value)}
            placeholder={`Ask AI about ${activeLabel.toLowerCase()}...`}
            rows={4}
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "14px 14px",
              borderRadius: 16,
              border: `1px solid ${S.border}`,
              background: S.bg,
              fontSize: 14,
              lineHeight: 1.65,
              color: S.text,
              outline: "none",
              resize: "none",
              fontFamily: "inherit",
            }}
          />
          <button onClick={onAsk} disabled={askLoading || !askPrompt.trim()} style={{ border: "none", background: P[600], color: "white", borderRadius: 12, padding: "12px 14px", fontSize: 13, fontWeight: 700, cursor: askLoading || !askPrompt.trim() ? "default" : "pointer", opacity: askLoading || !askPrompt.trim() ? 0.55 : 1, fontFamily: "inherit" }}>
            {askLoading ? "Thinking..." : "Ask AI"}
          </button>
        </div>
      </div>
    </div>
  );

  if (collapsed) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, height: "100%", padding: "16px 10px", background: "white", borderLeft: `1px solid ${S.border}` }}>
        <button
          onClick={onToggle}
          aria-label="Expand AI assistant"
          style={{ width: 42, height: 42, borderRadius: 14, border: `1px solid ${S.border}`, background: P[50], color: P[700], cursor: "pointer", fontSize: 16, fontWeight: 800, fontFamily: "inherit" }}
        >
          ✦
        </button>
        <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: P[700], textTransform: "uppercase" }}>
          AI Assistant
        </div>
        <div style={{ minWidth: 26, height: 26, borderRadius: 999, background: "#FFF7E8", color: "#D97706", fontSize: 11, fontWeight: 800, display: "grid", placeItems: "center" }}>
          {reviewItems.length}
        </div>
      </div>
    );
  }

  return (
    <>
    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, height: "100%", minHeight: 0, background: "white", borderLeft: `1px solid ${S.border}`, overflow: "hidden" }}>
      <div style={{ background: "white", overflow: "hidden", flexShrink: 0 }}>
        <div style={{ padding: "16px 18px", borderBottom: `1px solid ${S.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: P[900] }}>AI Assistant</div>
            <div style={{ marginTop: 4, fontSize: 12, color: S.muted }}>Selection-aware guidance for the current workspace.</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, background: P[50], color: P[600], fontSize: 12, fontWeight: 700 }}>
              {reviewItems.length} open
            </div>
            <button
              onClick={onToggle}
              aria-label="Collapse AI assistant"
              style={{ width: 34, height: 34, borderRadius: 12, border: `1px solid ${S.border}`, background: "white", color: S.muted, cursor: "pointer", fontSize: 13, fontWeight: 800, fontFamily: "inherit" }}
            >
              →
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: 16, minHeight: 0, flex: 1, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateRows: "auto minmax(0, 1fr)", minHeight: 0, height: "100%", border: `1px solid ${S.border}`, borderRadius: 18, overflow: "hidden", background: "white", boxShadow: "0 14px 40px rgba(38, 33, 92, 0.08)" }}>
          <div style={{ overflow: "hidden", borderBottom: `1px solid ${S.border}` }}>
            <button
              onClick={() => setContextCollapsed(v => !v)}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                padding: "14px 16px",
                border: "none",
                background: "#FCFBFF",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              <div style={{ textAlign: "left", flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em" }}>Workspace Context</div>
                <div style={{ marginTop: 4, fontSize: 13, color: S.muted }}>Focus, suggested updates, and quick actions</div>
                {contextCollapsed && (
                  <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, background: P[50], border: `1px solid ${S.border}`, color: P[700], fontSize: 11, fontWeight: 800 }}>
                      Changes ({reviewItems.length})
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, background: "#FFF7E8", border: "1px solid #F3D48C", color: "#D97706", fontSize: 11, fontWeight: 800 }}>
                      Review ({reviewItems.filter(item => item.severity === "review").length})
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, background: "#EEF8FF", border: "1px solid #BFDBFE", color: "#1D4ED8", fontSize: 11, fontWeight: 800 }}>
                      Updates
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, background: "#F6F3FF", border: `1px solid ${S.border}`, color: P[700], fontSize: 11, fontWeight: 800 }}>
                      Actions ({quickActions.length})
                    </span>
                  </div>
                )}
              </div>
              <span style={{ fontSize: 11, color: S.muted, transform: contextCollapsed ? "rotate(-90deg)" : "rotate(0deg)", transition: "transform 120ms ease" }}>▾</span>
            </button>

            {!contextCollapsed && (
              <div style={{ padding: 16, display: "grid", gap: 14, maxHeight: "38vh", overflowY: "auto" }}>
                <div style={{ padding: "14px 14px", borderRadius: 16, background: "linear-gradient(135deg, #F7F4FF 0%, #FFF9FC 100%)", border: `1px solid ${S.border}` }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em" }}>Current Focus</div>
                  <div style={{ marginTop: 8, fontSize: 16, fontWeight: 700, color: P[900] }}>{activeLabel}</div>
                  <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.6, color: S.muted }}>{activeSummary || "Select a section to see AI guidance, review flags, and suggested updates."}</div>
                </div>

                <div style={{ padding: "14px 14px", borderRadius: 16, background: "white", border: `1px solid ${S.border}` }}>
                  <div style={{ paddingBottom: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {tabs.map(tab => {
                      const active = aiTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setAiTab(tab.id)}
                          style={{
                            border: `1px solid ${active ? P[200] : S.border}`,
                            background: active ? P[50] : "white",
                            color: active ? P[700] : S.muted,
                            borderRadius: 999,
                            padding: "8px 12px",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          }}
                        >
                          {tab.label}{typeof tab.count === "number" ? ` (${tab.count})` : ""}
                        </button>
                      );
                    })}
                  </div>

                  {aiTab === "changes" && (
                    <div style={{ display: "grid", gap: 14 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Suggested Updates</div>
                        <div style={{ display: "grid", gap: 10 }}>
                          {reviewItems.length === 0 && (
                            <div style={{ padding: "14px 14px", borderRadius: 16, background: S.bg, border: `1px solid ${S.border}`, fontSize: 13, color: S.muted }}>
                              No narrative drift detected right now. The workspace looks aligned.
                            </div>
                          )}
                          {reviewItems.map(item => (
                            <div key={item.id} style={{ padding: "14px 14px", borderRadius: 16, background: "white", border: `1px solid ${S.border}` }}>
                              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                                <div>
                                  <div style={{ fontSize: 14, fontWeight: 700, color: P[900] }}>{item.title}</div>
                                  <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.6, color: S.muted }}>{item.body}</div>
                                </div>
                                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 999, background: item.severity === "review" ? "#FFF7E8" : "#EEF8FF", color: item.severity === "review" ? "#D97706" : "#1D4ED8", fontSize: 11, fontWeight: 800 }}>
                                  {item.severity === "review" ? "Review needed" : "Suggested"}
                                </span>
                              </div>
                              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                                <button onClick={() => onOpenSection(item.target)} style={{ border: "none", background: P[600], color: "white", borderRadius: 10, padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                                  Open {item.targetLabel}
                                </button>
                                <button onClick={() => onMarkReviewed(item.id)} style={{ border: `1px solid ${S.border}`, background: "white", color: S.text, borderRadius: 10, padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                                  Mark reviewed
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: P[700], textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Quick Actions</div>
                        <div style={{ display: "grid", gap: 8 }}>
                          {quickActions.map(action => (
                            <button
                              key={action.id}
                              onClick={() => onRunQuickAction(action)}
                              style={{
                                border: `1px solid ${S.border}`,
                                background: S.bg,
                                color: S.text,
                                borderRadius: 12,
                                padding: "10px 12px",
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: "pointer",
                                fontFamily: "inherit",
                                textAlign: "left",
                              }}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {aiTab === "review" && (
                    <div style={{ display: "grid", gap: 10 }}>
                      {reviewItems.filter(item => item.severity === "review").length === 0 && (
                        <div style={{ padding: "14px 14px", borderRadius: 16, background: S.bg, border: `1px solid ${S.border}`, fontSize: 13, color: S.muted }}>
                          Nothing urgent needs review right now.
                        </div>
                      )}
                      {reviewItems.filter(item => item.severity === "review").map(item => (
                        <div key={item.id} style={{ padding: "14px 14px", borderRadius: 16, background: "#FFF9EF", border: "1px solid #F3D48C" }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: P[900] }}>{item.title}</div>
                          <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.6, color: S.muted }}>{item.body}</div>
                          <button onClick={() => onOpenSection(item.target)} style={{ marginTop: 10, border: "none", background: "#F59E0B", color: "white", borderRadius: 10, padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                            Review in {item.targetLabel}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div style={{ minHeight: 0 }}>
            {conversationCard}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState("landing");
  const [active, setActive] = useState("product");
  const [collapsed, setCollapsed] = useState({});
  const [aiOpen, setAiOpen] = useState(false);
  const [aiRailCollapsed, setAiRailCollapsed] = useState(false);
  const [aiTab, setAiTab] = useState("changes");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiOutput, setAiOutput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [reviewDismissed, setReviewDismissed] = useState({});
  const [approvedChanges, setApprovedChanges] = useState({});
  const [compareVersionId, setCompareVersionId] = useState("");
  const [viewportWidth, setViewportWidth] = useState(typeof window === "undefined" ? 1280 : window.innerWidth);
  const [pd, setPd] = useState({
    name: "",
    description: "",
    launchDate: "",
    version: "",
    status: "Planned",
    problem: "",
    problemStatement: "",
    solution: "",
    audience: "",
    diff: "",
  });
  const [cap, setCap] = useState({
    features: "",
    integrations: "",
    featureBenefits: [
      { feature: "", benefit: "" },
    ],
  });
  const [productLayout, setProductLayout] = useState(DEFAULT_PRODUCT_LAYOUT);
  const [capLayout, setCapLayout] = useState(DEFAULT_CAP_LAYOUT);
  const [comp, setComp] = useState({
    competitors: "",
    differentiators: "",
    proofPoints: "",
    comparisonRows: [
      { category: "Ease of use", ourProduct: "", competitorOne: "", competitorTwo: "" },
      { category: "Implementation speed", ourProduct: "", competitorOne: "", competitorTwo: "" },
    ],
  });
  const [compLayout, setCompLayout] = useState(DEFAULT_COMP_LAYOUT);
  const [pos, setPos] = useState({ statement: "", valueProp: "", tagline: "", taglineOptions: "", keyValue: "" });
  const [posLayout, setPosLayout] = useState(DEFAULT_POSITIONING_LAYOUT);
  const [msg, setMsg] = useState({ headline: "", pillars: "", elevator: "" });
  const [msgLayout, setMsgLayout] = useState(DEFAULT_MESSAGING_LAYOUT);
  const [aud, setAud] = useState({ primary: "", secondary: "" });
  const [audLayout, setAudLayout] = useState(DEFAULT_AUDIENCE_LAYOUT);
  const [strat, setStrat] = useState({ goal: "", icp: "", channels: "" });
  const [stratLayout, setStratLayout] = useState(DEFAULT_STRATEGY_LAYOUT);
  const [story, setStory] = useState({ origin: "", customer: "", demo: "" });
  const [storyLayout, setStoryLayout] = useState(DEFAULT_STORY_LAYOUT);
  const [alignment, setAlignment] = useState({
    internal: [
      { id: "positioning", icon: "◉", title: "Positioning Statement", status: "In Review", sales: 3, product: 3, note: "No positioning statement entered yet — fill it in under Core Narrative → Positioning Statement." },
      { id: "messaging", icon: "▦", title: "Messaging", status: "In Review", sales: 3, product: 3, note: "No messaging pillars defined yet — add them under Core Narrative → Messaging Pillars." },
      { id: "diff", icon: "✶", title: "Top Differentiators", status: "In Review", sales: 3, product: 3, note: "No differentiators defined yet — add them under Competitive Intelligence and Positioning." },
      { id: "features", icon: "⊞", title: "Features vs Benefits", status: "In Review", sales: 3, product: 3, note: "No features or benefits defined yet — add them under Product Truth and Core Narrative tabs." },
    ],
    external: [
      { id: "market-message", icon: "◎", title: "Market Narrative", status: "In Review", sales: 3, product: 4, note: "Capture the message customers repeat back most clearly after seeing the story." },
      { id: "proof", icon: "✦", title: "Proof Points", status: "Needs Work", sales: 2, product: 3, note: "Document external proof like customer outcomes, adoption signals, and quotes." },
      { id: "objections", icon: "◌", title: "Objection Handling", status: "In Review", sales: 3, product: 2, note: "List recurring buyer objections and the strongest response for each." },
      { id: "resonance", icon: "◈", title: "Audience Resonance", status: "Aligned", sales: 4, product: 4, note: "Track what language and value messages resonate best with the target audience." },
    ],
  });
  const [analytics, setAnalytics] = useState({
    narrativePeriod: {
      id: "narrative-period-1",
      version: "v1.0",
      startDate: "2026-03-01",
      endDate: "2026-06-30",
    },
    performance: {
      revenue: "$480k",
      wins: 17,
      downloads: 120,
      engagement: "6.2%",
      signups: 42,
      conversions: 42,
    },
    metrics: [
      { id: "coverage", label: "Coverage", value: "78%", note: "Sections with usable feedback", tint: "linear-gradient(135deg, #F6F3FF 0%, #FFF8FC 100%)" },
      { id: "velocity", label: "Velocity", value: "12", note: "New feedback items this week", tint: "linear-gradient(135deg, #EEF8FF 0%, #F7FCFF 100%)" },
      { id: "clarity", label: "Clarity", value: "3.9", note: "Average message clarity score", tint: "linear-gradient(135deg, #FDF6EA 0%, #FFFDF7 100%)" },
    ],
    signals: [
      { id: "sales-calls", title: "Sales Call Signal", stage: "Emerging", note: "Capture repeated objections, high-conviction moments, and language prospects naturally use." },
      { id: "customer-feedback", title: "Customer Feedback Signal", stage: "Active", note: "Summarize the strongest customer reactions, surprises, and confusion points from interviews or demos." },
      { id: "market-patterns", title: "Market Pattern Signal", stage: "Watching", note: "Track how often similar competitors or buyers describe the same problem and category." },
    ],
    versions: [
      {
        id: "narrative-v1",
        version: "Narrative v1",
        startDate: "2026-01-01",
        endDate: "2026-03-31",
        performance: { revenue: "$320k", wins: 11, downloads: 74, engagement: "4.8%", conversions: 26 },
        signals: [
          { text: "Messaging too broad for sales calls" },
          { text: "Prospects ask for clearer proof points" },
        ],
        alignment: {
          internal: [{ score: 6.2 }, { score: 5.8 }, { score: 6.4 }],
          external: [{ score: 5.9 }, { score: 5.4 }, { score: 6.1 }],
        },
        healthScore: 6.1,
      },
    ],
  });
  const [confidence, setConfidence] = useState({
    factors: [
      { id: "message", title: "Message Confidence", score: "4", note: "How confident are we that the story is clear and persuasive?" },
      { id: "proof", title: "Proof Confidence", score: "3", note: "Do we have enough evidence to support the claims we are making?" },
      { id: "market", title: "Market Confidence", score: "3", note: "How strong is our understanding of what the market actually cares about?" },
      { id: "launch", title: "Launch Confidence", score: "4", note: "How ready are we to use this narrative in a launch or GTM motion?" },
    ],
    decisionNotes: "",
  });
  const [assets, setAssets] = useState({ notes: "" });
  const [assetsLayout, setAssetsLayout] = useState(DEFAULT_ASSETS_LAYOUT);
  const [brand, setBrand] = useState({
    tagline: "",
    tones: ["Professional", "Friendly"],
    colors: [
      { label: "Primary", value: "#7C4DFF" },
      { label: "Accent", value: "#4F46E5" },
    ],
    headingFont: "Sora",
    bodyFont: "DM Sans",
    logoName: "",
    dos: "",
    donts: "",
    legal: "",
  });
  const useCanvasColumns = viewportWidth >= 980;

  const narrativeHealthMetrics = {
    positioningClarity: boundedNarrativeScore(pos.statement, 4),
    messagingAlignment: boundedNarrativeScore(msg.pillars || msg.headline, 4),
    marketAdoption: Math.max(1, Math.min(10, Math.round(average(analytics.metrics.map(metric => Number.parseFloat(metric.value) || 0)) / 10))),
    storyResonance: boundedNarrativeScore(story.customer || story.origin, 4),
  };
  const feedbackSignals = analytics.signals.map((signal, index) => ({
    text: signal.note || signal.title,
    category: signal.title,
    frequency: Math.max(18, 40 - index * 6),
  }));
  const alignmentMatrix = {
    internal: [
      { label: "Product team", score: Math.round(average(alignment.internal.map(section => section.product)) * 2) },
      { label: "Sales team", score: Math.round(average(alignment.internal.map(section => section.sales)) * 2) },
      { label: "Marketing team", score: boundedNarrativeScore(msg.headline + msg.pillars + pos.valueProp, 3) },
    ],
    external: [
      { label: "Customers", score: Math.round(average(alignment.external.map(section => section.product)) * 2) },
      { label: "Prospects", score: Math.round(average(alignment.external.map(section => section.sales)) * 2) },
      { label: "Partners", score: boundedNarrativeScore(comp.differentiators + comp.proofPoints, 2) },
    ],
  };
  const aiContext = {
    productTruth: pd,
    capabilities: cap,
    narrative: { positioning: pos, messaging: msg, audience: aud, story, strategy: strat },
    feedbackSignals,
    performance: analytics.performance,
  };
  const narrativeHealthScore = Number((Object.values(narrativeHealthMetrics).reduce((sum, value) => sum + value, 0) / Object.values(narrativeHealthMetrics).length).toFixed(1));
  const confidenceScore = Number((average(confidence.factors.map(factor => (Number(factor.score) || 0) * 2))).toFixed(1));
  const narrativeVersions = [
    {
      id: analytics.narrativePeriod.id,
      version: analytics.narrativePeriod.version.replace(/^v/i, "Narrative v"),
      startDate: analytics.narrativePeriod.startDate,
      endDate: analytics.narrativePeriod.endDate,
      performance: analytics.performance,
      signals: feedbackSignals,
      alignment: alignmentMatrix,
      healthScore: narrativeHealthScore,
      confidenceScore,
    },
    ...(analytics.versions || []),
  ];
  const compareVersion = narrativeVersions.find(version => version.id === compareVersionId) || narrativeVersions[1] || null;
  const feedbackDashboardData = {
    narrativePeriod: analytics.narrativePeriod,
    narrativeHealth: narrativeHealthMetrics,
    performance: analytics.performance,
    feedbackSignals,
    alignment: alignmentMatrix,
    versions: narrativeVersions,
    aiContext,
    confidence,
    confidenceScore,
  };

  const dataMap = { product: pd, capabilities: cap, competitive: comp, positioning: pos, messaging: msg, audience: aud, strategy: strat, story, alignment, analytics, confidence, assets };
  const previewMap = {
    product: pd.problem, capabilities: cap.features, competitive: comp.competitors,
    positioning: pos.statement, messaging: msg.headline, audience: aud.primary,
    strategy: strat.goal, story: story.origin, alignment: feedbackSignals[0]?.text, analytics: feedbackSignals[1]?.text || analytics.signals[0]?.note, confidence: confidence.decisionNotes || confidence.factors[0]?.note, assets: assets.notes,
  };
  const sectionLabels = Object.fromEntries(NAV.flatMap(group => group.items).map(item => [item.id, item.label]));
  const rawReviewItems = [
    !pos.statement && pd.problem ? {
      id: "positioning-needs-update",
      title: "Positioning needs updating",
      body: "Product truth is taking shape, but the positioning statement is still empty. Review the narrative before it drifts.",
      target: "positioning",
      targetLabel: sectionLabels.positioning,
      severity: "review",
    } : null,
    (cap.features || cap.featureBenefits?.some(item => item.feature || item.benefit)) && !msg.pillars ? {
      id: "messaging-missing-pillars",
      title: "Messaging should reflect latest capabilities",
      body: "Capabilities include product detail, but messaging pillars are still light. The story may not reflect the newest value.",
      target: "messaging",
      targetLabel: sectionLabels.messaging,
      severity: "review",
    } : null,
    comp.differentiators && !pos.valueProp ? {
      id: "value-prop-gap",
      title: "Value proposition may be out of sync",
      body: "Differentiators are defined, but the value proposition does not yet carry them through.",
      target: "positioning",
      targetLabel: sectionLabels.positioning,
      severity: "suggested",
    } : null,
    pd.diff && !comp.proofPoints ? {
      id: "proof-points-gap",
      title: "Proof points are missing",
      body: "Product differentiation exists, but Competitive Intelligence still needs proof points to back it up.",
      target: "competitive",
      targetLabel: sectionLabels.competitive,
      severity: "review",
    } : null,
    brand.tagline && !assets.notes ? {
      id: "asset-rollout-gap",
      title: "Assets may need refreshing",
      body: "Brand guidance is evolving. Review launch assets so they stay aligned with the newest brand direction.",
      target: "assets",
      targetLabel: sectionLabels.assets,
      severity: "suggested",
    } : null,
  ].filter(Boolean).filter(item => !reviewDismissed[item.id]);
  const sectionFlagCounts = rawReviewItems.reduce((acc, item) => {
    acc[item.target] = (acc[item.target] || 0) + 1;
    return acc;
  }, {});

  const panelMap = {
    product: <ProductPanel d={pd} set={setPd} compact={!useCanvasColumns} layout={productLayout} setLayout={setProductLayout} />,
    capabilities: <CapabilitiesPanel d={cap} set={setCap} compact={!useCanvasColumns} layout={capLayout} setLayout={setCapLayout} />,
    competitive: <CompetitivePanel d={comp} set={setComp} pd={pd} compact={!useCanvasColumns} layout={compLayout} setLayout={setCompLayout} />,
    positioning: <PositioningPanel d={pos} set={setPos} pd={pd} compact={!useCanvasColumns} layout={posLayout} setLayout={setPosLayout} />,
    messaging: <MessagingPanel d={msg} set={setMsg} pd={pd} compact={!useCanvasColumns} layout={msgLayout} setLayout={setMsgLayout} />,
    audience: <AudiencePanel d={aud} set={setAud} pd={pd} compact={!useCanvasColumns} layout={audLayout} setLayout={setAudLayout} />,
    strategy: <StrategyPanel d={strat} set={setStrat} pd={pd} compact={!useCanvasColumns} layout={stratLayout} setLayout={setStratLayout} />,
    story: <StoryPanel d={story} set={setStory} pd={pd} compact={!useCanvasColumns} layout={storyLayout} setLayout={setStoryLayout} />,
    alignment: <AlignmentPanel d={{
      ...feedbackDashboardData,
      reviewItems: rawReviewItems,
      approvedChanges,
      compareVersion,
      onChangeCompare: setCompareVersionId,
      onOpenSection: sectionId => setActive(sectionId),
      onApproveChange: approveReviewItem,
      onDismissChange: dismissReviewItem,
      onPublishVersion: publishNarrativeVersion,
    }} set={setAlignment} compact={!useCanvasColumns} />,
    analytics: <AnalyticsPanel d={feedbackDashboardData} set={setAnalytics} compact={!useCanvasColumns} />,
    confidence: <ConfidencePanel d={{ ...confidence, confidenceScore, narrativeHealth: narrativeHealthMetrics, alignment: alignmentMatrix, aiContext }} set={setConfidence} compact={!useCanvasColumns} />,
    assets: <AssetsPanel d={assets} set={setAssets} pd={pd} compact={!useCanvasColumns} layout={assetsLayout} setLayout={setAssetsLayout} />,
  };

  const activeGroup = NAV.find(g => g.items.some(i => i.id === active))?.group || "";
  const activeLabel = NAV.flatMap(g => g.items).find(i => i.id === active)?.label || "";
  const isCompact = viewportWidth < 1180;
  const isMobile = viewportWidth < 820;
  const showDesktopAiRail = !isMobile;
  const activeSummary = previewMap[active];
  const quickActions = [
    { id: "summarize", label: `Summarize ${activeLabel}` },
    { id: "sharpen", label: `Sharpen ${activeLabel}` },
    { id: "risks", label: `Find risks in ${activeLabel}` },
  ];

  function dismissReviewItem(itemId) {
    setReviewDismissed(prev => ({ ...prev, [itemId]: true }));
  }

  function approveReviewItem(item) {
    if (!item) return;

    if (item.id === "positioning-needs-update") {
      setPos(prev => ({
        ...prev,
        statement: prev.statement || `For ${pd.audience || "modern teams"} who need a clearer way to solve ${pd.problem || "this problem"}, ${pd.name || "this product"} is the solution that delivers ${pd.solution || "a sharper outcome"} with less narrative drift.`,
      }));
    }

    if (item.id === "messaging-missing-pillars") {
      const topBenefits = (cap.featureBenefits || [])
        .filter(entry => entry.feature || entry.benefit)
        .slice(0, 3)
        .map(entry => `${entry.feature || "Feature"}: ${entry.benefit || "Customer benefit"}`)
        .join(" | ");
      setMsg(prev => ({
        ...prev,
        pillars: prev.pillars || topBenefits || `Clear value, proof-backed differentiation, and launch-ready messaging for ${pd.audience || "the target audience"}.`,
      }));
    }

    if (item.id === "value-prop-gap") {
      setPos(prev => ({
        ...prev,
        valueProp: prev.valueProp || `${pd.name || "Loop"} helps ${pd.audience || "go-to-market teams"} turn product truth into a clear story with stronger differentiation and measurable feedback.`,
      }));
    }

    if (item.id === "proof-points-gap") {
      setComp(prev => ({
        ...prev,
        proofPoints: prev.proofPoints || `${pd.diff || "Differentiation"} supported by ${analytics.performance.revenue} influenced revenue, ${analytics.performance.wins} wins, and ${analytics.performance.downloads} asset downloads.`,
      }));
    }

    if (item.id === "asset-rollout-gap") {
      setAssets(prev => ({
        ...prev,
        notes: prev.notes || `Refresh launch assets to align with ${brand.tagline || "the latest brand direction"} and updated narrative claims.`,
      }));
    }

    setApprovedChanges(prev => ({ ...prev, [item.id]: true }));
    dismissReviewItem(item.id);
    setActive(item.target);
  }

  function publishNarrativeVersion() {
    const current = narrativeVersions[0];
    const nextStartDate = addDays(analytics.narrativePeriod.endDate, 1);
    const nextEndDate = addDays(nextStartDate, 89);

    setAnalytics(prev => ({
      ...prev,
      versions: [
        current,
        ...(prev.versions || []).filter(version => version.id !== current.id),
      ],
      narrativePeriod: {
        id: `narrative-period-${Date.now()}`,
        version: nextVersionLabel(prev.narrativePeriod.version),
        startDate: nextStartDate,
        endDate: nextEndDate,
      },
    }));

    setCompareVersionId(current.id);
  }

  useEffect(() => {
    function onResize() {
      setViewportWidth(window.innerWidth);
    }

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!isMobile) {
      setAiOpen(false);
    }
  }, [isMobile]);

  async function runAssistantPrompt(promptText) {
    if (!promptText?.trim() || aiLoading) return;
    setAiLoading(true);
    setAiOutput(await callClaude(promptText));
    setAiLoading(false);
  }

  function handleQuickAction(action) {
    const promptText = `${action.label}. Current section: ${activeLabel}. Current content: ${activeSummary || "No content yet."}`;
    setAiTab("ask");
    setAiPrompt(promptText);
    runAssistantPrompt(promptText);
  }

  return (
    <div style={{ minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif", background: S.bg, color: S.text }}>
      <AppTabsHeader screen={screen} onChange={setScreen} />

      {screen === "landing" && <LandingPage onOpenWorkspace={() => setScreen("workspace")} />}

      {screen === "brand" && (
        <BrandGuidelinePage brand={brand} setBrand={setBrand} />
      )}

      {screen === "community" && (
        <InfoPage
          eyebrow="Community"
          title="Bring customers, advocates, and internal teams into one shared orbit."
          description="Use this area to define community programs, member experience, engagement rituals, and how Loop should support ongoing conversations beyond the workspace."
        />
      )}

      {screen === "intelligence" && (
        <div style={{ padding: "34px 28px 56px", background: "linear-gradient(180deg, #FBFAFF 0%, #F4F3FF 100%)" }}>
          <div style={{ maxWidth: 1360, margin: "0 auto", display: "grid", gap: 22 }}>
            <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 26, padding: "28px 30px", boxShadow: "0 14px 34px rgba(83, 74, 183, 0.06)" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: P[600], textTransform: "uppercase", letterSpacing: "0.08em" }}>Narrative Intelligence</div>
              <div style={{ marginTop: 10, fontSize: 34, fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.04em", color: P[900] }}>Narrative Intelligence</div>
              <div style={{ marginTop: 12, maxWidth: 820, fontSize: 15, lineHeight: 1.7, color: S.muted }}>
                Executive control tower for narrative health, business impact, market shifts, readiness, and what changed between versions. This page is intentionally higher-level than the operator-facing Feedback Intelligence view.
              </div>
            </div>

            <NarrativeIntelligence
              narrativeHealthScore={narrativeHealthScore}
              confidenceScore={confidenceScore}
              currentVersion={narrativeVersions[0]}
              previousVersion={compareVersion}
              reviewItems={rawReviewItems}
              feedbackSignals={feedbackSignals}
            />
          </div>
        </div>
      )}

      {screen === "workspace" && (
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", minHeight: "calc(100vh - 73px)", background: S.bg, color: S.text, overflowX: "hidden" }}>

      {/* Sidebar */}
      <div style={{ width: isMobile ? "100%" : isCompact ? 220 : 255, flexShrink: 0, background: S.sidebar, borderRight: isMobile ? "none" : `1px solid ${S.border}`, borderBottom: isMobile ? `1px solid ${S.border}` : "none", display: "flex", flexDirection: "column", overflowY: "auto" }}>
        <div style={{ padding: "18px 18px 14px", borderBottom: `1px solid ${S.border}` }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: P[800], letterSpacing: "-0.5px" }}>LOOP</div>
        </div>
        <div style={{ padding: "14px 18px 8px" }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: S.muted, letterSpacing: "0.1em", textTransform: "uppercase" }}>Workspace</span>
        </div>

        {NAV.map(({ group, icon, items }) => (
          <div key={group}>
            <button onClick={() => setCollapsed(c => ({ ...c, [group]: !c[group] }))} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              width: "100%", padding: "10px 18px", background: activeGroup === group ? P[100] : "transparent",
              border: "none", cursor: "pointer", fontFamily: "inherit",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13, color: P[400] }}>{icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: P[800] }}>{group}</span>
              </div>
              <span style={{ fontSize: 10, color: S.muted, transform: collapsed[group] ? "rotate(-90deg)" : "rotate(0deg)", display: "inline-block" }}>▾</span>
            </button>
            {!collapsed[group] && items.map(item => (
              <button key={item.id} onClick={() => setActive(item.id)} style={{
                display: "flex", alignItems: "center", gap: 8,
                width: "100%", padding: "8px 18px 8px 30px",
                background: active === item.id ? P[200] + "88" : "transparent",
                border: "none", cursor: "pointer", fontFamily: "inherit",
                borderLeft: active === item.id ? `3px solid ${P[600]}` : "3px solid transparent",
              }}>
                <span style={{ fontSize: 11, color: active === item.id ? P[600] : S.light }}>{item.icon}</span>
                <span style={{ fontSize: 13, color: active === item.id ? P[800] : S.muted, fontWeight: active === item.id ? 600 : 400, textAlign: "left" }}>
                  {item.label.length > 20 ? item.label.slice(0, 19) + "…" : item.label}
                </span>
                {!!sectionFlagCounts[item.id] && (
                  <span style={{ marginLeft: "auto", minWidth: 18, height: 18, borderRadius: 999, background: "#FFF7E8", color: "#D97706", fontSize: 10, fontWeight: 800, display: "grid", placeItems: "center" }}>
                    {sectionFlagCounts[item.id]}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}

      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        {/* Top bar */}
        <div style={{ padding: isMobile ? "14px 18px" : "16px 28px", borderBottom: `1px solid ${S.border}`, background: "white", display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center", justifyContent: "space-between", gap: isMobile ? 14 : 22, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14, minWidth: 0, flex: 1 }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", background: P[100], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: P[600] }}>∞</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : isCompact ? "minmax(0, 1fr)" : "minmax(280px, 1fr) minmax(280px, 1fr)", alignItems: "center", gap: isMobile ? 10 : 32, minWidth: 0 }}>
                <input
                  value={pd.name}
                  onChange={e => setPd(p => ({ ...p, name: e.target.value }))}
                  placeholder="Product Name"
                  style={{
                    minWidth: 0,
                    border: "none",
                    background: "transparent",
                    padding: "2px 0",
                    fontSize: 15,
                    lineHeight: 1.3,
                    fontWeight: 600,
                    color: S.text,
                    outline: "none",
                    fontFamily: "inherit",
                  }}
                />
                <input
                  value={pd.description}
                  onChange={e => setPd(p => ({ ...p, description: e.target.value }))}
                  placeholder="Add one-line description"
                  style={{
                    minWidth: 0,
                    border: "none",
                    background: "transparent",
                    padding: "2px 0",
                    textAlign: "right",
                    fontSize: 15,
                    lineHeight: 1.3,
                    fontWeight: 600,
                    color: S.text,
                    outline: "none",
                    fontFamily: "inherit",
                  }}
                />
              </div>
              <div style={{ marginTop: 10, fontSize: 11, color: S.muted, display: "flex", gap: 12, alignItems: "center", flexWrap: isCompact ? "wrap" : "nowrap", whiteSpace: isCompact ? "normal" : "nowrap", overflowX: "auto", paddingBottom: 2 }}>
                <span>Owner: Mayank Trivedi</span>
                <span>·</span>
                <span style={{ fontWeight: 500 }}>Launch Date</span>
                <input
                  type="date"
                  value={pd.launchDate}
                  onChange={e => setPd(p => ({ ...p, launchDate: e.target.value }))}
                  style={{
                    border: `1px solid ${S.border}`,
                    background: S.bg,
                    borderRadius: 6,
                    padding: "3px 8px",
                    fontSize: 11,
                    color: S.muted,
                    outline: "none",
                    fontFamily: "inherit",
                    height: 28,
                  }}
                />
                <span>·</span>
                <span style={{ fontWeight: 500 }}>Version</span>
                <input
                  value={pd.version}
                  onChange={e => setPd(p => ({ ...p, version: e.target.value }))}
                  placeholder="v1.0"
                  style={{
                    width: 68,
                    border: `1px solid ${S.border}`,
                    background: S.bg,
                    borderRadius: 6,
                    padding: "3px 8px",
                    fontSize: 11,
                    color: S.muted,
                    outline: "none",
                    fontFamily: "inherit",
                    height: 28,
                  }}
                />
                <span>·</span>
                <span style={{ fontWeight: 500 }}>Status</span>
                <select
                  value={pd.status}
                  onChange={e => setPd(p => ({ ...p, status: e.target.value }))}
                  style={{
                    border: `1px solid ${P[200]}`,
                    background: P[50],
                    color: P[800],
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 9px",
                    outline: "none",
                    fontFamily: "inherit",
                    height: 28,
                  }}
                >
                  <option>Planned</option>
                  <option>Started</option>
                  <option>Work-In-Progress</option>
                  <option>delayed</option>
                  <option>ready</option>
                  <option>live</option>
                </select>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignSelf: isMobile ? "flex-start" : "auto" }}>
            {isMobile && (
              <button
                onClick={() => setAiOpen(v => !v)}
                style={{ padding: "9px 14px", borderRadius: 10, border: `1px solid ${aiOpen ? P[200] : S.border}`, background: aiOpen ? P[50] : "white", color: aiOpen ? P[700] : S.text, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
              >
                {aiOpen ? "Hide AI Assistant" : `AI Assistant${rawReviewItems.length ? ` (${rawReviewItems.length})` : ""}`}
              </button>
            )}
            <button style={{ padding: "9px 18px", borderRadius: 10, border: `1px solid ${S.border}`, background: "white", color: S.text, fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Log In
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: "hidden", padding: 0, minHeight: 0 }}>
        <div style={{ display: "flex", height: "100%", minHeight: 0 }}>
          <div style={{ flex: 1, minWidth: 0, padding: isMobile ? "18px 14px 24px" : isCompact ? "22px 20px 28px" : "28px 36px 36px", overflowY: "auto", minHeight: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: S.text }}>{activeGroup}</h2>
              <span style={{ fontSize: 18, color: S.light, cursor: "pointer", letterSpacing: 2 }}>···</span>
            </div>

            <div style={{ background: "white", border: `1px solid ${S.border}`, borderRadius: 18, overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: `1px solid ${S.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: S.text }}>{activeLabel}</span>
                  {!!sectionFlagCounts[active] && (
                    <span style={{ minWidth: 18, height: 18, borderRadius: 999, background: "#FFF7E8", color: "#D97706", fontSize: 10, fontWeight: 800, display: "grid", placeItems: "center" }}>
                      {sectionFlagCounts[active]}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: 18, color: S.light, cursor: "pointer" }}>···</span>
              </div>
              <div style={{ padding: "22px 20px 28px" }}>
                {panelMap[active]}
              </div>
            </div>
          </div>

          {showDesktopAiRail && (
            <div style={{ width: aiRailCollapsed ? 72 : 360, flexShrink: 0, background: "white", transition: "width 180ms ease", height: "calc(100vh - 112px)", maxHeight: "calc(100vh - 112px)", minHeight: 0, position: "sticky", top: 0, alignSelf: "flex-start", overflow: "hidden" }}>
              <WorkspaceAIPanel
                collapsed={aiRailCollapsed}
                onToggle={() => setAiRailCollapsed(v => !v)}
                activeLabel={activeLabel}
                activeSummary={activeSummary}
                aiTab={aiTab}
                setAiTab={setAiTab}
                quickActions={quickActions}
                onRunQuickAction={handleQuickAction}
                reviewItems={rawReviewItems}
                onOpenSection={sectionId => setActive(sectionId)}
                onMarkReviewed={itemId => setReviewDismissed(prev => ({ ...prev, [itemId]: true }))}
                askPrompt={aiPrompt}
                setAskPrompt={setAiPrompt}
                onAsk={() => runAssistantPrompt(aiPrompt)}
                askOutput={aiOutput}
                askLoading={aiLoading}
                chatDocked={!aiRailCollapsed}
                chatDockWidth={360}
              />
            </div>
          )}
        </div>

          {aiOpen && (isCompact || isMobile) && (
            <div style={{ marginTop: 20, padding: isMobile ? "0 14px 24px" : "0 20px 28px" }}>
              <WorkspaceAIPanel
                collapsed={false}
                onToggle={() => setAiOpen(v => !v)}
                activeLabel={activeLabel}
                activeSummary={activeSummary}
                aiTab={aiTab}
                setAiTab={setAiTab}
                quickActions={quickActions}
                onRunQuickAction={handleQuickAction}
                reviewItems={rawReviewItems}
                onOpenSection={sectionId => setActive(sectionId)}
                onMarkReviewed={itemId => setReviewDismissed(prev => ({ ...prev, [itemId]: true }))}
                askPrompt={aiPrompt}
                setAskPrompt={setAiPrompt}
                onAsk={() => runAssistantPrompt(aiPrompt)}
                askOutput={aiOutput}
                askLoading={aiLoading}
                chatDocked={false}
              />
            </div>
          )}
        </div>
      </div>
    </div>
      )}
    </div>
  );
}





