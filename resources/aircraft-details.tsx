import { McpUseProvider, useWidget, useWidgetTheme, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  aircraft: z.object({
    id: z.string(), name: z.string(), manufacturer: z.string(), country: z.string(),
    firstFlight: z.number(), safetyScore: z.number(), fatalAccidents: z.number(),
    oddsOfDeath: z.string(), comfortScore: z.number(), ecoScore: z.number(),
    maxPassengers: z.number(), range: z.string(), cruiseSpeed: z.string(),
    category: z.string(), inService: z.boolean(), totalBuilt: z.number(),
  }),
  safetyLabel: z.string(),
  scoreColor: z.string(),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Detailed aircraft safety, comfort, and technical specifications",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

function ScoreRing({ value, label, color, size, theme }: { value: number; label: string; color: string; size: number; theme: string }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div style={{ textAlign: "center" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={theme === "dark" ? "#334155" : "#e2e8f0"} strokeWidth={4} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={4} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.6s ease" }} />
        <text x="50%" y="50%" textAnchor="middle" dy="0.35em"
          style={{ fontSize: size * 0.28, fontWeight: 800, fill: color }}>{value}</text>
      </svg>
      <div style={{ fontSize: 11, fontWeight: 600, color: theme === "dark" ? "#94a3b8" : "#64748b", marginTop: 4 }}>{label}</div>
    </div>
  );
}

function SpecRow({ label, value, theme }: { label: string; value: string; theme: string }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", padding: "10px 0",
      borderBottom: `1px solid ${theme === "dark" ? "#1e293b" : "#f1f5f9"}`,
    }}>
      <span style={{ fontSize: 13, color: theme === "dark" ? "#94a3b8" : "#64748b" }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: theme === "dark" ? "#f1f5f9" : "#0f172a" }}>{value}</span>
    </div>
  );
}

export default function AircraftDetails() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontFamily: "system-ui, -apple-system, sans-serif" }}>
          <p style={{ fontSize: 14 }}>Loading aircraft details...</p>
        </div>
      </McpUseProvider>
    );
  }

  const ac = props.aircraft;
  const c = {
    bg: theme === "dark" ? "#0f172a" : "#f8fafc",
    card: theme === "dark" ? "#1e293b" : "#ffffff",
    text: theme === "dark" ? "#f1f5f9" : "#0f172a",
    sub: theme === "dark" ? "#94a3b8" : "#64748b",
    border: theme === "dark" ? "#334155" : "#e2e8f0",
  };

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: c.bg, color: c.text }}>
        {/* Hero */}
        <div style={{
          padding: "28px 24px",
          background: theme === "dark"
            ? "linear-gradient(135deg, #0f172a, #1e1b4b)"
            : "linear-gradient(135deg, #f8fafc, #ede9fe)",
          borderBottom: `1px solid ${c.border}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme === "dark" ? "#a78bfa" : "#7c3aed", marginBottom: 4, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>{ac.manufacturer}</div>
              <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>{ac.name}</div>
            </div>
            <div style={{
              padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              backgroundColor: ac.inService ? (theme === "dark" ? "#064e3b" : "#d1fae5") : (theme === "dark" ? "#7f1d1d" : "#fee2e2"),
              color: ac.inService ? (theme === "dark" ? "#34d399" : "#059669") : (theme === "dark" ? "#f87171" : "#dc2626"),
            }}>
              {ac.inService ? "In Service" : "Retired"}
            </div>
          </div>
          <div style={{ fontSize: 13, color: c.sub }}>
            {ac.category} | First flight: {ac.firstFlight} | {ac.country}
          </div>
        </div>

        <div style={{ padding: "24px" }}>
          {/* Score Rings */}
          <div style={{
            display: "flex", justifyContent: "center", gap: 28, marginBottom: 24,
            padding: "20px", borderRadius: 14, backgroundColor: c.card,
            border: `1px solid ${c.border}`,
          }}>
            <ScoreRing value={ac.safetyScore} label="Safety" color={props.scoreColor} size={80} theme={theme} />
            <ScoreRing value={ac.comfortScore} label="Comfort" color={theme === "dark" ? "#38bdf8" : "#0284c7"} size={80} theme={theme} />
            <ScoreRing value={ac.ecoScore} label="Eco-Friendly" color={theme === "dark" ? "#4ade80" : "#16a34a"} size={80} theme={theme} />
          </div>

          {/* Accident Record */}
          <div style={{
            padding: 16, borderRadius: 12, marginBottom: 20,
            backgroundColor: ac.fatalAccidents === 0
              ? (theme === "dark" ? "#064e3b20" : "#ecfdf5")
              : (theme === "dark" ? "#7f1d1d20" : "#fef2f2"),
            border: `1px solid ${ac.fatalAccidents === 0 ? (theme === "dark" ? "#06543880" : "#a7f3d0") : (theme === "dark" ? "#7f1d1d80" : "#fecaca")}`,
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4, color: ac.fatalAccidents === 0 ? (theme === "dark" ? "#34d399" : "#059669") : (theme === "dark" ? "#f87171" : "#dc2626") }}>
              {ac.fatalAccidents === 0 ? "Zero Fatal Accidents" : `${ac.fatalAccidents} Fatal Accident${ac.fatalAccidents > 1 ? "s" : ""}`}
            </div>
            <div style={{ fontSize: 13, color: c.sub }}>
              Odds of fatal incident: {ac.oddsOfDeath}
            </div>
          </div>

          {/* Technical Specifications */}
          <div style={{
            padding: "16px 20px", borderRadius: 12, backgroundColor: c.card,
            border: `1px solid ${c.border}`,
          }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: c.sub, marginBottom: 4, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Technical Specifications</h3>
            <SpecRow label="Max Passengers" value={`${ac.maxPassengers}`} theme={theme} />
            <SpecRow label="Range" value={ac.range} theme={theme} />
            <SpecRow label="Cruise Speed" value={ac.cruiseSpeed} theme={theme} />
            <SpecRow label="Total Built" value={ac.totalBuilt.toLocaleString()} theme={theme} />
            <SpecRow label="First Flight" value={`${ac.firstFlight}`} theme={theme} />
            <SpecRow label="Category" value={ac.category} theme={theme} />
          </div>
        </div>
      </div>
    </McpUseProvider>
  );
}
