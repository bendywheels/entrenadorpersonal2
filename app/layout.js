import './globals.css'
import { Inter } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'entrenadorpersonal.cat — Connecta gimnasos i entrenadors',
  description: 'La plataforma esportiva olímpica que connecta gimnasos i entrenadors personals a Catalunya. Swipe, match i entrena.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ca" className="dark">
      <body className={`${inter.className} bg-black text-white antialiased`}>
        {children}
        <Toaster theme="dark" position="top-center" richColors />
      </body>
    </html>
  )
}
