import type { Metadata } from "next";
import { archivo, grotesk } from "./ui/fonts";
import "./globals.css";
import SessionProvider from "./SessionProvider";

export const metadata: Metadata = {
  title: "iTalk",
  description: "Social network with posts, friends and real-time chat",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} ${grotesk.variable}`}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
