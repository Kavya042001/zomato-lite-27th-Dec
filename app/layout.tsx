import "./globals.css";

export const metadata = { title: "Zomato Lite" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-[560px] px-6 py-12">{children}</main>
      </body>
    </html>
  );
}
