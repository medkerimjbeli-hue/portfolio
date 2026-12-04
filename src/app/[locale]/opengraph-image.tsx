import { ImageResponse } from "next/og";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Mohamed Kerim Jbeli — Developer. Builder. Leader.";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/** Default social card per locale, rendered at build time in the site's visual language. */
export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const d = getDictionary(locale);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#090B18",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(139,92,246,0.45), transparent 45%), radial-gradient(circle at 10% 100%, rgba(56,189,248,0.25), transparent 45%)",
          color: "#F5F5FF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "linear-gradient(135deg, #8B5CF6, #38BDF8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            MKJ
          </div>
          <div style={{ fontSize: 30, color: "#A0A6BD" }}>Mohamed Kerim Jbeli</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, fontWeight: 700, lineHeight: 1, letterSpacing: -4 }}>
          <span>{d.hero.headline[0]}</span>
          <span style={{ color: "#A78BFA" }}>{d.hero.headline[1]}</span>
          <span>{d.hero.headline[2]}</span>
        </div>
        <div style={{ fontSize: 26, color: "#A0A6BD", letterSpacing: 4, textTransform: "uppercase" }}>
          {d.home.areas.map((a) => a.title).join(" · ")}
        </div>
      </div>
    ),
    size,
  );
}
