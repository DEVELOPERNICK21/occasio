import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";

export const metadata: Metadata = {
  title: {
    default: "Occasio: invitations and wishes on one link",
    template: "%s · Occasio",
  },
  description:
    "Make a wedding or party invitation, or a personal wish, on your phone and share it as one link. No app needed to open it.",
  openGraph: {
    title: "Occasio: invitations and wishes on one link",
    description: "Invitations and personal wishes that open on any phone.",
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
