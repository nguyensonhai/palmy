import type { Metadata } from 'next';
import { Fraunces, Inter, Space_Mono } from 'next/font/google';
import './globals.css';

/**
 * Fraunces — display / brand title (lofi retro-organic feel)
 * Inter     — UI body text (clean, highly legible)
 * Space Mono — code labels, FPS counter, terminal elements
 */
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['700', '800', '900'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600'],
  display: 'swap',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '700'],
  display: 'swap',
});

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
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${spaceMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
