import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Bodoni_Moda } from "next/font/google"
import "styles/globals.css"

const displayFont = Bodoni_Moda({
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  variable: "--font-display",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light" className={displayFont.variable}>
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
