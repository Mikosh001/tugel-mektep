import type { Metadata, Viewport } from "next";
import "../public/tugel/style.css";

export const metadata: Metadata = {
  title: "Түгел — Ақтау қаласы №34 жалпы білім беретін мектеп",
  description: "Ақтау қаласындағы №34 жалпы білім беретін мектепке арналған «Түгел» порталы: кесте, қатысу, хабарлар мен үй тапсырмасы.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#f7f8f4" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="kk"><body>{children}</body></html>;
}

