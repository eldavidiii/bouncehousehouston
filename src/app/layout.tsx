import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";

export const metadata: Metadata = {
  title: "Panadería Mamy Lau | Pan Artesanal en CDMX",
  description: "Pan artesanal hecho con amor y tradición. Conchas, pasteles, galletas y más. Entrega a domicilio en Ciudad de México.",
  keywords: "panadería, pan artesanal, CDMX, conchas, pasteles, entrega a domicilio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
