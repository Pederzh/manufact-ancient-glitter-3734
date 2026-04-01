import { McpUseProvider, useWidget, useWidgetTheme, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  airlines: z.array(z.object({
    id: z.string(),
    name: z.string(),
    country: z.string(),
    countryCode: z.string(),
    alliance: z.string(),
    safetyScore: z.number(),
    serviceScore: z.number(),
    fleetSize: z.number(),
    fatalAccidents: z.number(),
    lastCrashYear: z.string(),
    iataCode: z.string(),
    onTimeRate: z.number(),
  })),
  totalCount: z.number(),
  query: z.string(),
  sortBy: z.string(),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Display a list of airlines with safety and service ratings",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

function getScoreColor(score: number, theme: string): string {
  if (score >= 95) return theme === "dark" ? "#34d399" : "#059669";
  if (score >= 90) return theme === "dark" ? "#4ade80" : "#16a34a";
  if (score >= 85) return theme === "dark" ? "#a3e635" : "#65a30d";
  if (score >= 75) return theme === "dark" ? "#facc15" : "#ca8a04";
  return theme === "dark" ? "#f87171" : "#dc2626";
}

function getSafetyBadge(score: number): string {
  if (score >= 95) return "EXCELLENT";
  if (score >= 90) return "VERY GOOD";
  if (score >= 85) return "GOOD";
  if (score >= 75) return "FAIR";
  return "POOR";
}

export default function AirlineList() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontFamily: "system-ui, -apple-system, sans-serif" }}>
          <div style={{ fontSize: 36, marginBottom: 12, opacity: 0.5 }}>...</div>
          <p style={{ fontSize: 14 }}>Searching airlines...</p>
        </div>
      </McpUseProvider>
    );
  }

  const c = {
    bg: theme === "dark" ? "#0f172a" : "#f8fafc",
    card: theme === "dark" ? "#1e293b" : "#ffffff",
    text: theme === "dark" ? "#f1f5f9" : "#0f172a",
    sub: theme === "dark" ? "#94a3b8" : "#64748b",
    border: theme === "dark" ? "#334155" : "#e2e8f0",
    accent: theme === "dark" ? "#38bdf8" : "#0284c7",
    headerBg: theme === "dark" ? "#1e293b" : "#ffffff",
  };

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: c.bg, color: c.text }}>
        {/* Header */}
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${c.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Airlines</span>
            <span style={{
              fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 10,
              backgroundColor: c.accent + "20", color: c.accent,
            }}>{props.totalCount} results</span>
          </div>
          {props.query && <p style={{ margin: 0, fontSize: 13, color: c.sub }}>Showing results for "{props.query}"</p>}
        </div>

        {/* List */}
        <div style={{ padding: "12px 16px" }}>
          {props.airlines.map((airline, idx) => (
            <div
              key={airline.id}
              style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "14px 16px", marginBottom: 8, borderRadius: 12,
                backgroundColor: c.card, border: `1px solid ${c.border}`,
                transition: "box-shadow 0.15s",
              }}
            >
              {/* Rank */}
              <div style={{
                width: 32, height: 32, borderRadius: 8, display: "flex",
                alignItems: "center", justifyContent: "center",
                backgroundColor: idx < 3 ? c.accent + "15" : c.bg,
                color: idx < 3 ? c.accent : c.sub,
                fontSize: 13, fontWeight: 700, flexShrink: 0,
              }}>
                {idx + 1}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {airline.name}
                  </span>
                  <span style={{ fontSize: 11, color: c.sub, fontWeight: 500, flexShrink: 0 }}>
                    {airline.iataCode}
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12, color: c.sub }}>
                  <span>{airline.country}</span>
                  <span style={{ opacity: 0.4 }}>|</span>
                  <span>{airline.alliance !== "None" ? airline.alliance : "Independent"}</span>
                  <span style={{ opacity: 0.4 }}>|</span>
                  <span>{airline.fleetSize} aircraft</span>
                </div>
              </div>

              {/* Safety Score */}
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{
                  fontSize: 20, fontWeight: 700, lineHeight: 1.2,
                  color: getScoreColor(airline.safetyScore, theme),
                }}>
                  {airline.safetyScore}
                </div>
                <div style={{
                  fontSize: 9, fontWeight: 700, letterSpacing: "0.06em",
                  color: getScoreColor(airline.safetyScore, theme), opacity: 0.8,
                  marginTop: 2,
                }}>
                  {getSafetyBadge(airline.safetyScore)}
                </div>
              </div>

              {/* Fatal Accidents Indicator */}
              <div style={{
                width: 36, height: 36, borderRadius: "50%", display: "flex",
                alignItems: "center", justifyContent: "center", flexShrink: 0,
                backgroundColor: airline.fatalAccidents === 0
                  ? (theme === "dark" ? "#065f46" : "#d1fae5")
                  : (theme === "dark" ? "#7f1d1d" : "#fee2e2"),
                fontSize: 14,
              }}>
                {airline.fatalAccidents === 0 ? "\u2713" : airline.fatalAccidents}
              </div>
            </div>
          ))}
        </div>

        {props.airlines.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: c.sub }}>
            <p style={{ fontSize: 16, fontWeight: 500 }}>No airlines found</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>Try adjusting your search criteria</p>
          </div>
        )}

        {/* Legend */}
        <div style={{ padding: "12px 24px 20px", display: "flex", gap: 16, justifyContent: "center", fontSize: 11, color: c.sub }}>
          <span>Score out of 100</span>
          <span style={{ opacity: 0.4 }}>|</span>
          <span style={{ color: theme === "dark" ? "#34d399" : "#059669" }}>{"\u2713"} = No fatal accidents</span>
          <span style={{ opacity: 0.4 }}>|</span>
          <span>Number = Fatal accident count</span>
        </div>
      </div>
    </McpUseProvider>
  );
}
