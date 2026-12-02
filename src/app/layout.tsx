import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/src/context/CartContext';
import CartDrawer from '@/src/components/CartDrawer';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-serif' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'VALDSTORE | Calzados y Prendas Deportivas de Marca',
  description: 'Encuentra los mejores sneakers y prendas deportivas originales en VALDSTORE.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${fraunces.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="font-sans bg-white text-espresso-dark antialiased"
      >
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}