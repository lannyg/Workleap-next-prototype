import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { UserProvider } from "@/components/user-context";
import { DynamicFavicon } from "@/components/dynamic-favicon";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-editorial-wide",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export const metadata: Metadata = {
  title: "Workleap — Manager Week Ahead",
  description: "Concept prototype for the Manager Week Ahead experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className={`${inter.variable} ${lora.variable} antialiased font-sans h-full`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <UserProvider>
            <DynamicFavicon />
            <AppShell>
              {children}
            </AppShell>
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
