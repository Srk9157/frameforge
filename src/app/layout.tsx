
import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://frameforge.amplify.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "FRAMEFORGE — Ideas forged into stories",
    template: "%s | FRAMEFORGE",
  },

  description:
    "An independent creative collective bringing together filmmakers, creators, editors, writers and strategists to turn ideas into powerful visual experiences.",

  applicationName: "FRAMEFORGE",
verification: {
  google: "nENj4c8BWom9LTiNrCtBee2E1Digq8HKuMKzsZGf3yU",
},

  openGraph: {
    title: "FRAMEFORGE — Ideas forged into stories",
    description:
      "An independent creative collective. Film. Digital. Storytelling.",
    url: siteUrl,
    siteName: "FRAMEFORGE",
    locale: "en_IN",
    type: "website",
    images: [
      {
       url: "/opengraph-image.png",
       alt: "FRAMEFORGE — Ideas forged into stories",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "FRAMEFORGE — Ideas forged into stories",
    description:
      "An independent creative collective. Film. Digital. Storytelling.",
    images: ["/opengraph-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
