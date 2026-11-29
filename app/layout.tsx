import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Icon } from "@/components/icons";
import { PixelField } from "@/components/pixel-field";
import { BootScreen } from "@/components/boot-screen";
import { ExperienceControls } from "@/components/experience-controls";
import { GlassReflection } from "@/components/glass-reflection";
import "@fontsource-variable/jost";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaxCalsy — Indian income tax, calmy",
  description:
    "Work out Indian income tax under both regimes, build a document checklist for your income type, and download filing-ready formats.",
};

const links = [
  { href: "/calculator", label: "Calculator" },
  { href: "/guide", label: "Document guides" },
  { href: "/formats", label: "Formats" },
  { href: "/calculations", label: "Saved" },
];

const themeScript = `(function(){try{var t=localStorage.getItem("taxcalsy.theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <PixelField />
        <GlassReflection />
        <BootScreen />
        <div className="shell">
          <header className="nav">
            <div className="container nav-inner">
              <Link href="/" className="brand" aria-label="TaxCalsy home">
                <span className="brand-mark" aria-hidden="true">
                  <Icon name="shield" size={16} />
                </span>
                <span>TaxCalsy</span>
              </Link>
              <nav className="links" aria-label="Main">
                {links.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </nav>
              <ExperienceControls />
            </div>
          </header>
          <main className="page">{children}</main>
          <footer className="site">
            <div className="container stack">
              <p>
                TaxCalsy computes tax for FY 2025-26 (AY 2026-27) using the Finance Act 2025 slabs. It is
                guidance, not a filed return — confirm with a chartered accountant before you file.
              </p>
              <p>Built in India for Indian taxpayers.</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
