import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FRAMEFORGE® — Ideas forged into stories",
  description:
    "An independent creative collective bringing together filmmakers, creators, editors, writers and strategists to turn ideas into powerful visual experiences.",
  openGraph: {
    title: "FRAMEFORGE® — Ideas forged into stories",
    description: "Independent creative collective. Film. Digital. Storytelling.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
