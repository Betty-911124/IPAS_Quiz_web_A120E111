import Link from "next/link";
import { BookOpenCheck, Bookmark } from "lucide-react";
import "./globals.css";

export const metadata = { title: "iPAS 線上刷題系統" };
export const dynamic = "force-dynamic";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>
        <header className="bg-white border-b">
          <nav className="max-w-5xl mx-auto px-5 h-16 flex justify-between items-center">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-bold text-teal-800"
            >
              <BookOpenCheck /> iPAS 刷題室
            </Link>
            <Link href="/mistakes" className="flex gap-2 items-center">
              <Bookmark size={18} />
              錯題本
            </Link>
          </nav>
        </header>
        <main className="max-w-5xl mx-auto py-10 px-5 space-y-6">
          {children}
        </main>
      </body>
    </html>
  );
}
