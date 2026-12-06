
import './globals.css';

export const metadata = {
  title: 'Sino ang Impostor? | Filipino Party Game',
  description:
    'Hulaan. Magkunwari. Manalo. Isang Filipino social deduction party game.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Sino ang Impostor?',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'IMPOSTOR',
  },
  icons: {
    icon: '/app-icon.png',
    apple: '/app-icon.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080b16',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fil">
      <body>{children}</body>
    </html>
  );
}
