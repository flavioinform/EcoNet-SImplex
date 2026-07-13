import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Eco-Net Simplex Simulator',
  description:
    'Simulador educativo de optimización de red LoRaWAN rural (Huara, Tarapacá) mediante el método Simplex de dos fases.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
