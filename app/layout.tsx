import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DevFolio — Developer Resume Builder',
  description: 'Analyze your GitHub profile and build a professional, ATS-friendly developer resume in minutes.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
