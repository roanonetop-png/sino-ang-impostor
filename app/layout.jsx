import './globals.css';

export const metadata = {
  title: 'Sino ang Impostor? | Filipino Party Game',
  description: 'Hulaan. Magkunwari. Manalo. Isang Filipino social deduction party game.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/app-icon.png', apple: '/app-icon.png' },
};

export default function RootLayout({ children }) {
  return <html lang="fil"><body>{children}</body></html>;
}
