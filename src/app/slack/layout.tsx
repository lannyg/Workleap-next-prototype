import type { Metadata } from "next";
import { Lato } from "next/font/google";

export const metadata: Metadata = {
  title: "Slack — Workleap Manager Week Ahead",
};

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export default function SlackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={lato.className}>{children}</div>;
}
