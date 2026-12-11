import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { AppProvider } from "@/lib/app";
import PwaRegister from "@/components/PwaRegister";

export const metadata = {
  title: "Daftar — دفتر",
  description: "Gestion d'école de soutien : élèves, groupes, présence, paiements et paie des enseignants.",
  applicationName: "Daftar",
  appleWebApp: { capable: true, title: "Daftar", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#1f3a8a" };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" dir="ltr">
      <head>
        {/* use-credentials keeps the manifest loading while Vercel login protection is on */}
        <link rel="manifest" href="/manifest.json" crossOrigin="use-credentials" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;700&display=swap" rel="stylesheet" />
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
