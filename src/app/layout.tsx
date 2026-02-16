import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
    title: "Lì Xì Tết - Mở Lì Xì May Mắn",
    description: "Chơi game mở lì xì tết, nhận quà may mắn. Chúc mừng năm mới!",
    keywords: "lì xì, tết, game, quà tết, may mắn",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="vi">
            <body className={inter.className}>{children}</body>
        </html>
    );
}
