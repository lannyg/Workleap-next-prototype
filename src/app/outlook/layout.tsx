import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Outlook",
};

export default function OutlookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="font-sans">{children}</div>;
}
