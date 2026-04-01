import { McpUseProvider, useWidget, useWidgetTheme, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  aircraft: z.array(z.object({
    id: z.string(), name: z.string(), manufacturer: z.string(), country: z.string(),
    firstFlight: z.number(), safetyScore: z.number(), fatalAccidents: z.number(),
    oddsOfDeath: z.string(), comfortScore: z.number(), ecoScore: z.number(),
    category: z.string(), maxPassengers: z.number(),
  })),
  totalCount: z.number(),
  query: z.string(),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Display a list of aircraft models with safety and comfort ratings",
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

function MiniBar({ value, max, color, theme }: { value: number; max: number; color: string; theme: string }) {
  return (
    <div style={{ height: 4, borderRadius: 2, backgroundColor: theme === "dark" ? "#334155" : "#e2e8f0", width: 48 }}>
      <div style={{ height: "100%", borderRadius: 2, width: `${(value / max) * 100}%`, backgroundColor: color }} />
    </div>
  );
}

export default function AircraftList() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontFamily: "system-ui, -apple-system, sans-serif" }}>
          <p style={{ fontSize: 14 }}>Searching aircraft...</p>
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
    accent: theme === "dark" ? "#a78bfa" : "#7c3aed",
  };

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: c.bg, color: c.text }}>
        {/* Header */}
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${c.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Aircraft Models</span>
            <span style={{
              fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 10,
              backgroundColor: c.accent + "20", color: c.accent,
            }}>{props.totalCount} results</span>
          </div>
          {props.query && <p style={{ margin: "4px 0 0", fontSize: 13, color: c.sub }}>Showing results for "{props.query}"</p>}
        </div>

        {/* Grid */}
        <div style={{ padding: "16px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {props.aircraft.map((ac, idx) => {
            const safetyCol = getScoreColor(ac.safetyScore, theme);
            return (
              <div key={ac.id} style={{
                padding: 16, borderRadius: 12, backgroundColor: c.card,
                border: `1px solid ${c.border}`,
              }}>
                {/* Top row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{ac.name}</div>
                    <div style={{ fontSize: 12, color: c.sub }}>{ac.manufacturer} | {ac.category}</div>
                  </div>
                  <div style={{
                    width: 42, height: 42, borderRadius: 10, display: "flex",
                    alignItems: "center", justifyContent: "center",
                    backgroundColor: safetyCol + "18", border: `1.5px solid ${safetyCol}40`,
                  }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: safetyCol }}>{ac.safetyScore}</span>
                  </div>
                </div>

                {/* Metrics */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, color: c.sub, marginBottom: 3 }}>Safety</div>
                    <MiniBar value={ac.safetyScore} max={100} color={safetyCol} theme={theme} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: c.sub, marginBottom: 3 }}>Comfort</div>
                    <MiniBar value={ac.comfortScore} max={100} color={theme === "dark" ? "#38bdf8" : "#0284c7"} theme={theme} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: c.sub, marginBottom: 3 }}>Eco</div>
                    <MiniBar value={ac.ecoScore} max={100} color={theme === "dark" ? "#4ade80" : "#16a34a"} theme={theme} />
                  </div>
                </div>

                {/* Bottom info */}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: c.sub }}>
                  <span>First flight: {ac.firstFlight}</span>
                  <span>Up to {ac.maxPassengers} pax</span>
                </div>

                {/* Odds */}
                <div style={{
                  marginTop: 10, padding: "6px 10px", borderRadius: 8, fontSize: 11, fontWeight: 500,
                  backgroundColor: ac.fatalAccidents === 0
                    ? (theme === "dark" ? "#064e3b30" : "#ecfdf5")
                    : (theme === "dark" ? "#7f1d1d30" : "#fef2f2"),
                  color: ac.fatalAccidents === 0
                    ? (theme === "dark" ? "#34d399" : "#059669")
                    : (theme === "dark" ? "#fca5a5" : "#dc2626"),
                }}>
                  {ac.oddsOfDeath === "No fatal accidents" ? "\u2713 No fatal accidents" : `Odds: ${ac.oddsOfDeath}`}
                </div>
              </div>
            );
          })}
        </div>

        {props.aircraft.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: c.sub }}>
            <p style={{ fontSize: 16, fontWeight: 500 }}>No aircraft found</p>
          </div>
        )}
      </div>
    </McpUseProvider>
  );
}
