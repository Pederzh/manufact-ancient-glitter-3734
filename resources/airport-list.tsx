import { McpUseProvider, useWidget, useWidgetTheme, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  airports: z.array(z.object({
    id: z.string(), name: z.string(), code: z.string(), city: z.string(),
    country: z.string(), countryCode: z.string(), serviceScore: z.number(),
    cleanlinessScore: z.number(), punctualityScore: z.number(), noiseLevel: z.string(),
    yearOpened: z.number(), rating: z.number(), annualPassengers: z.string(),
  })),
  totalCount: z.number(),
  query: z.string(),
  sortBy: z.string(),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Display a list of airports with quality and service ratings",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

function Stars({ count, theme }: { count: number; theme: string }) {
  const active = theme === "dark" ? "#fbbf24" : "#d97706";
  const inactive = theme === "dark" ? "#334155" : "#e2e8f0";
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width="14" height="14" viewBox="0 0 20 20">
          <path
            d="M10 1l2.39 4.84 5.34.78-3.87 3.77.91 5.33L10 13.27l-4.77 2.5.91-5.33-3.87-3.77 5.34-.78z"
            fill={i <= count ? active : inactive}
          />
        </svg>
      ))}
    </div>
  );
}

function getNoiseBadge(level: string, theme: string) {
  const colors: Record<string, { bg: string; text: string }> = {
    Low: { bg: theme === "dark" ? "#064e3b30" : "#ecfdf5", text: theme === "dark" ? "#34d399" : "#059669" },
    Medium: { bg: theme === "dark" ? "#78350f30" : "#fffbeb", text: theme === "dark" ? "#fbbf24" : "#d97706" },
    High: { bg: theme === "dark" ? "#7f1d1d30" : "#fef2f2", text: theme === "dark" ? "#f87171" : "#dc2626" },
  };
  const c = colors[level] || colors.Medium;
  return (
    <span style={{
      padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
      backgroundColor: c.bg, color: c.text,
    }}>
      {level === "Low" ? "Quiet" : level === "Medium" ? "Moderate" : "Noisy"}
    </span>
  );
}

export default function AirportList() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontFamily: "system-ui, -apple-system, sans-serif" }}>
          <p style={{ fontSize: 14 }}>Searching airports...</p>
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
    accent: theme === "dark" ? "#fb923c" : "#ea580c",
  };

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: c.bg, color: c.text }}>
        {/* Header */}
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${c.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Airports</span>
            <span style={{
              fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 10,
              backgroundColor: c.accent + "20", color: c.accent,
            }}>{props.totalCount} results</span>
          </div>
          {props.query && <p style={{ margin: "4px 0 0", fontSize: 13, color: c.sub }}>Showing results for "{props.query}"</p>}
        </div>

        {/* List */}
        <div style={{ padding: "12px 16px" }}>
          {props.airports.map((ap, idx) => (
            <div key={ap.id} style={{
              display: "flex", alignItems: "center", gap: 16,
              padding: "14px 16px", marginBottom: 8, borderRadius: 12,
              backgroundColor: c.card, border: `1px solid ${c.border}`,
            }}>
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
                    {ap.name}
                  </span>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                    backgroundColor: theme === "dark" ? "#334155" : "#e2e8f0", color: c.sub,
                  }}>{ap.code}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12, color: c.sub, alignItems: "center" }}>
                  <span>{ap.city}, {ap.country}</span>
                  <span style={{ opacity: 0.4 }}>|</span>
                  <span>{ap.annualPassengers} passengers/yr</span>
                  <span style={{ opacity: 0.4 }}>|</span>
                  {getNoiseBadge(ap.noiseLevel, theme)}
                </div>
              </div>

              {/* Rating */}
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <Stars count={ap.rating} theme={theme} />
                <div style={{ fontSize: 11, color: c.sub, marginTop: 4 }}>
                  Service: {ap.serviceScore}
                </div>
              </div>
            </div>
          ))}
        </div>

        {props.airports.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: c.sub }}>
            <p style={{ fontSize: 16, fontWeight: 500 }}>No airports found</p>
          </div>
        )}
      </div>
    </McpUseProvider>
  );
}
