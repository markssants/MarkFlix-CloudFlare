import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

const description = "MarkFlix: sua biblioteca pessoal para cadastrar e organizar os filmes e séries que você quer assistir.";

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "MarkFlix – Sua biblioteca de filmes e séries", template: "%s | MarkFlix" },
  description,
  applicationName: "MarkFlix",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "MarkFlix",
    description,
    siteName: "MarkFlix",
    locale: "pt_BR",
    type: "website",
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: "MarkFlix" }],
  },
  twitter: { card: "summary_large_image", title: "MarkFlix", description, images: ["/og.svg"] },
};

export const viewport: Viewport = { themeColor: "#0b0b10", width: "device-width", initialScale: 1 };

// Aplica o tema salvo antes da hidratação (evita flash). Escuro por padrão.
const themeScript = `try{var t=localStorage.getItem('markflix-theme');if(t!=='light')document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
