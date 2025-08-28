import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/providers/auth-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Wedding SaaS - Create Beautiful Digital Invitations",
  description: "Create stunning digital wedding invitations with RSVP, photo galleries, and more. Perfect for couples planning their special day.",
  keywords: "wedding invitation, digital invitation, RSVP, wedding planning, invitation maker",
  authors: [{ name: "Wedding SaaS Team" }],
  creator: "Wedding SaaS",
  openGraph: {
    title: "Wedding SaaS - Digital Wedding Invitations",
    description: "Create beautiful digital wedding invitations with ease",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
