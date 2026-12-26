import "./globals.css";
import { Fraunces, Manrope } from "next/font/google";

const serif = Fraunces({ subsets: ["latin"], variable: "--serif" });
const sans = Manrope({ subsets: ["latin"], variable: "--sans" });
export const metadata = { title: "Contato — Forlan" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`}><body>{children}</body></html>;
}
