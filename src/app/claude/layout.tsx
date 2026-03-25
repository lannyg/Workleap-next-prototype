import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Claude",
};

export default function ClaudeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
