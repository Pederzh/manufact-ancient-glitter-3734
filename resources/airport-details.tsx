import { McpUseProvider, useWidget, useWidgetTheme, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  airport: z.object({
    id: z.string(), name: z.string(), code: z.string(), city: z.string(),
    country: z.string(), countryCode: z.string(), serviceScore: z.number(),
    cleanlinessScore: z.number(), punctualityScore: z.number(), noiseLevel: z.string(),
    yearOpened: z.number(), terminals: z.number(), annualPassengers: z.string(),
    loungeCount: z.number(), rating: z.number(), transitScore: z.number(),
  }),
  scoreColor: z.string(),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Detailed airport quality, facilities, and ratings",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

function Stars({ count, theme }: { count: number; theme: string }) {
  const active = theme === "dark" ? "#fbbf24" : "#d97706";
  const inactive = theme === "dark" ? "#334155" : "#e2e8f0";
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width="20" height="20" viewBox="0 0 20 20">
          <path
            d="M10 1l2.39 4.84 5.34.78-3.87 3.77.91 5.33L10 13.27l-4.77 2.5.91-5.33-3.87-3.77 5.34-.78z"
            fill={i <= count ? active : inactive}
          />
        </svg>
      ))}
    </div>
  );
}

function ScoreBar({ label, value, max, color, theme }: { label: string; value: number; max: number; color: string; theme: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
        <span style={{ fontWeight: 500, color: theme === "dark" ? "#cbd5e1" : "#475569" }}>{label}</span>
        <span style={{ fontWeight: 700, color }}>{value}<span style={{ fontWeight: 400, fontSize: 11, opacity: 0.6 }}>/{max}</span></span>
      </div>
      <div style={{ height: 6, borderRadius: 3, backgroundColor: theme === "dark" ? "#334155" : "#e2e8f0", overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 3, width: `${pct}%`, backgroundColor: color, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, theme }: { label: string; value: string; sub?: string; theme: string }) {
  return (
    <div style={{
      padding: "14px 16px", borderRadius: 10,
      backgroundColor: theme === "dark" ? "#1e293b" : "#f1f5f9",
      border: `1px solid ${theme === "dark" ? "#334155" : "#e2e8f0"}`,
    }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: theme === "dark" ? "#f1f5f9" : "#0f172a", marginBottom: 2 }}>{value}</div>
      <div style={{ fontSize: 11, color: theme === "dark" ? "#94a3b8" : "#64748b", fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: 10, color: theme === "dark" ? "#64748b" : "#94a3b8", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function getNoiseInfo(level: string, theme: string) {
  const map: Record<string, { color: string; label: string }> = {
    Low: { color: theme === "dark" ? "#34d399" : "#059669", label: "Quiet Environment" },
    Medium: { color: theme === "dark" ? "#fbbf24" : "#d97706", label: "Moderate Noise" },
    High: { color: theme === "dark" ? "#f87171" : "#dc2626", label: "Noisy Environment" },
  };
  return map[level] || map.Medium;
}

export default function AirportDetails() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontFamily: "system-ui, -apple-system, sans-serif" }}>
          <p style={{ fontSize: 14 }}>Loading airport details...</p>
        </div>
      </McpUseProvider>
    );
  }

  const ap = props.airport;
  const c = {
    bg: theme === "dark" ? "#0f172a" : "#f8fafc",
    card: theme === "dark" ? "#1e293b" : "#ffffff",
    text: theme === "dark" ? "#f1f5f9" : "#0f172a",
    sub: theme === "dark" ? "#94a3b8" : "#64748b",
    border: theme === "dark" ? "#334155" : "#e2e8f0",
  };

  const noise = getNoiseInfo(ap.noiseLevel, theme);
  const getBarColor = (score: number) => {
    if (score >= 90) return theme === "dark" ? "#34d399" : "#059669";
    if (score >= 80) return theme === "dark" ? "#4ade80" : "#16a34a";
    if (score >= 70) return theme === "dark" ? "#facc15" : "#ca8a04";
    return theme === "dark" ? "#f87171" : "#dc2626";
  };

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: c.bg, color: c.text }}>
        {/* Hero */}
        <div style={{
          padding: "28px 24px",
          background: theme === "dark"
            ? "linear-gradient(135deg, #0f172a, #431407)"
            : "linear-gradient(135deg, #f8fafc, #fff7ed)",
          borderBottom: `1px solid ${c.border}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>{ap.name}</span>
                <span style={{
                  fontSize: 13, fontWeight: 700, padding: "3px 10px", borderRadius: 6,
                  backgroundColor: theme === "dark" ? "#334155" : "#e2e8f0", color: c.sub,
                }}>{ap.code}</span>
              </div>
              <div style={{ fontSize: 13, color: c.sub }}>
                {ap.city}, {ap.country} | Opened {ap.yearOpened}
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <Stars count={ap.rating} theme={theme} />
              <div style={{ fontSize: 11, color: c.sub, marginTop: 4 }}>{ap.rating}/5 stars</div>
            </div>
          </div>
        </div>

        <div style={{ padding: "24px" }}>
          {/* Quality Scores */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: c.sub, marginBottom: 14, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Quality Ratings</h3>
            <ScoreBar label="Service" value={ap.serviceScore} max={100} color={getBarColor(ap.serviceScore)} theme={theme} />
            <ScoreBar label="Cleanliness" value={ap.cleanlinessScore} max={100} color={getBarColor(ap.cleanlinessScore)} theme={theme} />
            <ScoreBar label="Punctuality" value={ap.punctualityScore} max={100} color={getBarColor(ap.punctualityScore)} theme={theme} />
            <ScoreBar label="Transit Experience" value={ap.transitScore} max={100} color={getBarColor(ap.transitScore)} theme={theme} />
          </div>

          {/* Noise Level */}
          <div style={{
            padding: 14, borderRadius: 10, marginBottom: 20,
            display: "flex", alignItems: "center", gap: 12,
            backgroundColor: theme === "dark" ? "#1e293b" : "#f1f5f9",
            border: `1px solid ${c.border}`,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8, display: "flex",
              alignItems: "center", justifyContent: "center",
              backgroundColor: noise.color + "20",
            }}>
              <span style={{ fontSize: 16 }}>{ap.noiseLevel === "Low" ? "\uD83E\uDD2B" : ap.noiseLevel === "High" ? "\uD83D\uDD0A" : "\uD83D\uDD09"}</span>
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: noise.color }}>{noise.label}</div>
              <div style={{ fontSize: 12, color: c.sub }}>Noise level: {ap.noiseLevel}</div>
            </div>
          </div>

          {/* Stats Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <StatCard label="Terminals" value={String(ap.terminals)} theme={theme} />
            <StatCard label="Lounges" value={String(ap.loungeCount)} theme={theme} />
            <StatCard label="Annual Passengers" value={ap.annualPassengers} theme={theme} />
            <StatCard label="Age" value={`${2026 - ap.yearOpened} years`} sub={`Opened ${ap.yearOpened}`} theme={theme} />
          </div>
        </div>
      </div>
    </McpUseProvider>
  );
}
