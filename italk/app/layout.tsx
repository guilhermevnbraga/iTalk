import type { Metadata } from "next";
import { montserrat } from "./ui/fonts";
import "./globals.css";
import SessionProvider from "./SessionProvider";

export const metadata: Metadata = {
  title: "iTalk",
  description: "Social Media",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={montserrat.className}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
