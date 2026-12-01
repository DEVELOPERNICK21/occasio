import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";

export const metadata: Metadata = {
  title: {
    default: "Occasio — Never miss what matters",
    template: "%s · Occasio",
  },
  description:
    "Save the people who matter once. Make a personalized digital wish for birthdays, anniversaries and every occasion, and share it as a link. Sending it for you on the day is coming soon.",
  openGraph: {
    title: "Occasio — Never miss what matters",
    description:
      "Personalized digital wishes for the right day. Save people once, never forget again.",
    type: "website",
  },
};

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <PublicShell>{children}</PublicShell>;
}
