import type { Metadata } from 'next';
import '../index.css'; // Switch to './globals.css' if your @tailwind directives are in src/app/globals.css

export const metadata: Metadata = {
  title: {
    default: 'INNOVATE INDIA | Hospital Project OS',
    template: '%s | INNOVATE INDIA — Hospital Project OS',
  },
  description:
    'Engineering-grade hospital feasibility, CapEx/DSCR modeling, and NABH compliance workspace by INNOVATE INDIA.',
  metadataBase: new URL('https://app.hospitalprojectconsultancy.com'),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F4F6F9] text-[#0A0F1C] antialiased selection:bg-[#00A8A8] selection:text-white">
        {children}
      </body>
    </html>
  );
}