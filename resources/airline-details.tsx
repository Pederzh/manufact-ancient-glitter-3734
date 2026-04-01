import { McpUseProvider, useWidget, useWidgetTheme, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  airline: z.object({
    id: z.string(), name: z.string(), country: z.string(), countryCode: z.string(),
    alliance: z.string(), safetyScore: z.number(), serviceScore: z.number(),
    fleetSize: z.number(), fatalAccidents: z.number(), lastCrashYear: z.string(),
    founded: z.number(), hub: z.string(), iataCode: z.string(),
    fleetTypes: z.array(z.string()), lostLuggageRate: z.string(), onTimeRate: z.number(),
  }),
  safetyLabel: z.string(),
  scoreColor: z.string(),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Detailed airline safety and service information",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

function ScoreBar({ label, value, max, color, theme }: { label: string; value: number; max: number; color: string; theme: string }) {
  const pct = Math.round((value / max) * 100);
  const trackColor = theme === "dark" ? "#334155" : "#e2e8f0";
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
        <span style={{ fontWeight: 500, color: theme === "dark" ? "#cbd5e1" : "#475569" }}>{label}</span>
        <span style={{ fontWeight: 700, color }}>{value}<span style={{ fontWeight: 400, fontSize: 11, opacity: 0.6 }}>/{max}</span></span>
      </div>
      <div style={{ height: 6, borderRadius: 3, backgroundColor: trackColor, overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 3, width: `${pct}%`, backgroundColor: color, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, theme }: { label: string; value: string; icon: string; theme: string }) {
  return (
    <div style={{
      padding: "14px 16px", borderRadius: 10,
      backgroundColor: theme === "dark" ? "#1e293b" : "#f1f5f9",
      border: `1px solid ${theme === "dark" ? "#334155" : "#e2e8f0"}`,
    }}>
      <div style={{ fontSize: 18, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: theme === "dark" ? "#f1f5f9" : "#0f172a", marginBottom: 2 }}>{value}</div>
      <div style={{ fontSize: 11, color: theme === "dark" ? "#94a3b8" : "#64748b", fontWeight: 500 }}>{label}</div>
    </div>
  );
}

export default function AirlineDetails() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontFamily: "system-ui, -apple-system, sans-serif" }}>
          <p style={{ fontSize: 14 }}>Loading airline details...</p>
        </div>
      </McpUseProvider>
    );
  }

  const a = props.airline;
  const c = {
    bg: theme === "dark" ? "#0f172a" : "#f8fafc",
    card: theme === "dark" ? "#1e293b" : "#ffffff",
    text: theme === "dark" ? "#f1f5f9" : "#0f172a",
    sub: theme === "dark" ? "#94a3b8" : "#64748b",
    border: theme === "dark" ? "#334155" : "#e2e8f0",
  };

  const safetyColor = props.scoreColor;
  const serviceColor = a.serviceScore >= 85 ? (theme === "dark" ? "#38bdf8" : "#0284c7") : (theme === "dark" ? "#facc15" : "#ca8a04");

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: c.bg, color: c.text }}>
        {/* Hero Header */}
        <div style={{
          padding: "28px 24px 24px",
          background: theme === "dark"
            ? `linear-gradient(135deg, #0f172a 0%, #1e293b 100%)`
            : `linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)`,
          borderBottom: `1px solid ${c.border}`,
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>{a.name}</span>
                <span style={{
                  fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 6,
                  backgroundColor: theme === "dark" ? "#334155" : "#e2e8f0",
                  color: c.sub,
                }}>{a.iataCode}</span>
              </div>
              <div style={{ fontSize: 13, color: c.sub, display: "flex", gap: 8, alignItems: "center" }}>
                <span>{a.country}</span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>{a.alliance !== "None" ? a.alliance : "Independent"}</span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>Est. {a.founded}</span>
              </div>
            </div>
            {/* Large Safety Score */}
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 72, height: 72, borderRadius: 16, display: "flex",
                alignItems: "center", justifyContent: "center",
                backgroundColor: safetyColor + "18", border: `2px solid ${safetyColor}40`,
              }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: safetyColor }}>{a.safetyScore}</span>
              </div>
              <div style={{
                fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", color: safetyColor,
                marginTop: 6, textTransform: "uppercase" as const,
              }}>{props.safetyLabel}</div>
            </div>
          </div>
        </div>

        <div style={{ padding: "20px 24px" }}>
          {/* Scores Section */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: c.sub, marginBottom: 14, textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>Ratings</h3>
            <ScoreBar label="Safety" value={a.safetyScore} max={100} color={safetyColor} theme={theme} />
            <ScoreBar label="Service Quality" value={a.serviceScore} max={100} color={serviceColor} theme={theme} />
            <ScoreBar label="On-Time Performance" value={a.onTimeRate} max={100} color={a.onTimeRate >= 80 ? (theme === "dark" ? "#4ade80" : "#16a34a") : (theme === "dark" ? "#facc15" : "#ca8a04")} theme={theme} />
          </div>

          {/* Accident Record */}
          <div style={{
            padding: 16, borderRadius: 12, marginBottom: 20,
            backgroundColor: a.fatalAccidents === 0
              ? (theme === "dark" ? "#064e3b20" : "#ecfdf5")
              : (theme === "dark" ? "#7f1d1d20" : "#fef2f2"),
            border: `1px solid ${a.fatalAccidents === 0 ? (theme === "dark" ? "#06543880" : "#a7f3d0") : (theme === "dark" ? "#7f1d1d80" : "#fecaca")}`,
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: a.fatalAccidents === 0 ? (theme === "dark" ? "#34d399" : "#059669") : (theme === "dark" ? "#f87171" : "#dc2626") }}>
              {a.fatalAccidents === 0 ? "No Fatal Accidents on Record" : `${a.fatalAccidents} Fatal Accident${a.fatalAccidents > 1 ? "s" : ""} on Record`}
            </div>
            <div style={{ fontSize: 12, color: c.sub }}>
              Last crash: {a.lastCrashYear}
            </div>
          </div>

          {/* Stats Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
            <StatCard label="Fleet Size" value={String(a.fleetSize)} icon="\u2708" theme={theme} />
            <StatCard label="Hub" value={a.hub.split("(")[0].trim()} icon="\uD83D\uDCCD" theme={theme} />
            <StatCard label="Lost Luggage" value={a.lostLuggageRate} icon="\uD83E\uDDF3" theme={theme} />
          </div>

          {/* Fleet Types */}
          <div style={{ marginBottom: 8 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: c.sub, marginBottom: 10, textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>Fleet Composition</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {a.fleetTypes.map((type) => (
                <span key={type} style={{
                  padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 500,
                  backgroundColor: theme === "dark" ? "#334155" : "#e2e8f0",
                  color: theme === "dark" ? "#e2e8f0" : "#334155",
                }}>{type}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </McpUseProvider>
  );
}
