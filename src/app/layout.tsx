import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import DataLoader from "@/components/DataLoader";
import styles from "@/components/Layout.module.css";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Talent Market Intelligence Radar",
  description: "Real-time insights about the hiring market, skills demand, and competitor recruiting activity.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DataLoader />
        <div className={styles.container}>
          <Sidebar />
          <div className={styles.mainWrapper}>
            <Header />
            <main className={styles.mainContent}>
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
