import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider, ToastProvider } from "@repo/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "Real-Estate — SaaS UI Component Library",
  description:
    "Modern Minimalist Real-Estate SaaS UI component library (@repo/ui) and interactive showcase built with Next.js, TypeScript, Tailwind CSS, and React Hook Form.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full bg-ui-bg text-ui-text">
        <ThemeProvider>
          <ToastProvider position="top-right">{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
