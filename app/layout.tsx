import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Ultra Pro Voice Changer',
  description: 'Professional voice changer with real-time effects',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
