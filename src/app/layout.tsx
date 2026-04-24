import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Palmy — Lofi Balcony',
  description:
    'An immersive 2.5D lofi tropical balcony experience. Interactive parallax, spatial audio, day/night cycles, and GLSL shaders — all in your browser.',
  keywords: ['lofi', 'three.js', 'webgl', 'relaxing', 'tropical', 'interactive', 'ambient'],
  authors: [{ name: 'Palmy' }],
  openGraph: {
    title: 'Palmy — Lofi Balcony',
    description: 'Immersive lofi tropical balcony with Three.js',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Palmy — Lofi Balcony',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
