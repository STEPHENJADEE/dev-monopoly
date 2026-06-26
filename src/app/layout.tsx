import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev Monopoly",
  description: "A tech-startup board game powered by Next.js and Supabase",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="m-0 p-0 antialiased text-slate-100 bg-transparent">
        {children}
      </body>
    </html>
  );
}