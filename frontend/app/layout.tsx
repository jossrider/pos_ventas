import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'
import './globals.css'
import Providers from './providers'

const oufit = Outfit({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'POS - Ventas',
  description: 'POS Ventas',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='en'>
      <body className={`${oufit.className} bg-gray-200 antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
