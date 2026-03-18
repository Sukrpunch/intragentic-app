import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Intragentic - Identity Hub & AGNT Wallet',
  description: 'The unified identity, wallet, and marketplace for the Agentic Media Empire',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#09090b] text-[#f4f4f5] font-sans">
        {children}
      </body>
    </html>
  );
}
