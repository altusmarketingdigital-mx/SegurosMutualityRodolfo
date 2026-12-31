import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: 'Red Protección | Membresía de Seguro Social y Plan 3×10',
  description:
    'Plataforma de membresía mensual de valor real (Seguro Social, salud y protección) por $500 MXN/mes con plan de compensación opcional Matriz 3×10.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
