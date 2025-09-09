import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Asterisk — Whispers & Footnotes',
  description: 'Local-first annotations with shared spaces',
};

export default function RootLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900 antialiased">{children}</body>
    </html>
  );
}


