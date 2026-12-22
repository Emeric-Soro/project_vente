import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { EtincellesOr } from "@/components/effets/EtincellesOr";
import { SCRIPT_THEME } from "@/components/theme/script-theme";
import "./globals.css";

// Une seule police variable, Archivo (choix Eméric, 22/12) :
// - titres en version élargie et très grasse (style streetwear),
// - texte courant en largeur normale.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: {
    default: "Parure SOCKA",
    template: "%s · Parure SOCKA",
  },
  description:
    "Collier, bracelet et chaîne de cheville SOCKA : bijoux dorés à breloques, pièce par pièce.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#16100a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      // Le script ci-dessous peut poser data-theme avant l'hydratation.
      suppressHydrationWarning
      className={`${archivo.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_THEME }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <EtincellesOr />
      </body>
    </html>
  );
}
