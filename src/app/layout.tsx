import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Sidebar } from "@/components/sidebar";
import { CommandBarProvider } from "@/components/command-bar-context";
import { CommandBar } from "@/components/command-bar";
import { NotificationTray } from "@/components/notification-tray";
import { UserProvider } from "@/components/user-context";
import { DynamicFavicon } from "@/components/dynamic-favicon";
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
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${lora.variable} antialiased font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <UserProvider>
            <DynamicFavicon />
            <CommandBarProvider>
              <div className="flex h-screen overflow-hidden bg-atmosphere">
                <div className="flex items-stretch gap-0 p-2 z-10 shrink-0">
                  <Sidebar />
                </div>
                <main className="relative flex-1 overflow-hidden">
                  <div className="h-full">
                    {children}
                  </div>
                  <NotificationTray />
                  <CommandBar />
                </main>
              </div>
            </CommandBarProvider>
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
