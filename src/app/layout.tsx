import "./globals.css";

export const metadata = { title: "Nazar", description: "Your market, watched overnight." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-stone-950 text-stone-100 antialiased">{children}</body>
    </html>
  );
}
