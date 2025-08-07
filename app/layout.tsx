import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LaTeX Diff Viewer',
  description: 'Modern web interface for viewing LaTeX file differences',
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