import type { Metadata } from 'next'
import './globals.css'
import { UserProvider } from '@/contexts/UserContext'

export const metadata: Metadata = {
  title: 'UniLove - Campus Reddit',
  description: 'Your campus community hub',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-dark-bg text-white min-h-screen">
        <UserProvider>
          {children}
        </UserProvider>
      </body>
    </html>
  )
}

