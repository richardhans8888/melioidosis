import { Newsreader, Libre_Franklin, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const serif = Newsreader({ subsets: ["latin"], weight: ["400", "600", "700"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = Libre_Franklin({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-mono" });

export const metadata = {
  title: "The Rain-Season Killer",
  description: "A soil bacterium follows the monsoon. Can a model built in Taiwan tell Africa when it is coming?",
};
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0F0F0F" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
