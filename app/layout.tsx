import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { DisplayPreferencesProvider } from "@/components/providers/display-preferences-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GoodVibez",
  description: "Citizen developer platform with AI agent deployments",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="goodvibez-theme"
        >
          <DisplayPreferencesProvider>
            <QueryProvider>{children}</QueryProvider>
          </DisplayPreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
