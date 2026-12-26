
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Studio",
    template: "%s | FRAMEFORGE Studio",
  },
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function StudioLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
