import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeInitializer } from "./theme-initializer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ledgely — Trading Journal",
  description: "Sleek and simple trading journal to track trades and performance.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Script id="ledgely-theme-init" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem('ledgely-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.remove('dark','light-theme');r.dataset.theme=d?'dark':'light';r.classList.add(d?'dark':'light-theme');r.style.colorScheme=d?'dark':'light';}catch(e){}`}
        </Script>
        <ThemeInitializer />
        {children}
      </body>
    </html>
  );
}
