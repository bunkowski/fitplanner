import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "FitPlanner - Planer treningow",
  description: "Planuj treningi i monitoruj swoje postepy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" data-bs-theme="dark">
      <body>{children}</body>
    </html>
  );
}