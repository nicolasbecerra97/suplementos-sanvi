import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from './components/CartProvider'
import CartDrawer from './components/CartDrawer'
import Cursor from './components/Cursor'

export const metadata: Metadata = {
  title: 'Suplementos Sanvi | San Vicente',
  description: 'Los mejores suplementos deportivos en San Vicente. Calidad premium, precios imbatibles y asesoramiento real para alcanzar tus objetivos.',
  icons: { icon: '/logo.jpeg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
        />
      </head>
      <body>
        <CartProvider>
          <Cursor />
          <CartDrawer />
          {children}
        </CartProvider>
      </body>
    </html>
  )
}
