import "./globals.css";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { I18nProvider } from "@/lib/i18n";
import { AppProvider } from "@/lib/app";
import PwaRegister from "@/components/PwaRegister";
import { SITE_URL } from "@/lib/site";

// The font is served from this site (no Google request, no render-blocking stylesheet).
// Only the Latin part is preloaded; the Arabic part loads when Arabic text is on screen.
const plex = IBM_Plex_Sans_Arabic({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plex",
});

const description = "Daftar, l'application de gestion des écoles de soutien en Algérie : élèves, groupes, présence, paiements et paie des enseignants.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Daftar — دفتر", template: "%s · Daftar" },
  description,
  applicationName: "Daftar",
  appleWebApp: { capable: true, title: "Daftar", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", siteName: "Daftar", title: "Daftar — دفتر", description, locale: "fr_DZ" },
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#1f3a8a" };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" dir="ltr" className={plex.variable}>
      <head>
        {/* use-credentials keeps the manifest loading while Vercel login protection is on */}
        <link rel="manifest" href="/manifest.json" crossOrigin="use-credentials" />
        {/* Open the connection to Supabase early: the first data request is on the critical path */}
        {process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <link rel="preconnect" href={process.env.NEXT_PUBLIC_SUPABASE_URL} crossOrigin="anonymous" />
        )}
      </head>
      <body>
        <I18nProvider>
          <AppProvider>{children}</AppProvider>
        </I18nProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
