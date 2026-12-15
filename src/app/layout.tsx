import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Tracking Kredit — PT BPR Bank Wonosobo", description: "Pelacakan proses kredit" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id"><body>{children}</body></html>; }
