import './globals.css'

export const metadata = {
  title: 'CRAP AWARD 2027 — Антипремия ру-стриминга',
  description: 'Единственная премия, которую стыдно получить и почётно не дать.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
