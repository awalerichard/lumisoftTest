import { Poppins, Open_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider, ThemeProvider } from "../contexts";
import { LocaleProvider } from "../contexts/LocaleContext";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "Mesa — Restaurant Call & Text Coverage (Private Beta)",
  description:
    "Mesa covers calls, texts, and bookings so your hosts stay with guests. Fewer missed calls, fewer no-shows, more direct reservations. Private beta for busy dining rooms.",
  keywords:
    "restaurant phone answering, restaurant call handling, reservation assistant, reduce no-shows, restaurant texting, front of house automation, hospitality operations",
  openGraph: {
    title: "Mesa — Restaurant Call & Text Coverage (Private Beta)",
    description:
      "Mesa covers calls, texts, and bookings so your hosts stay with guests. Fewer missed calls, fewer no-shows, more direct reservations. Private beta for busy dining rooms.",
    type: "website",
    url: "https://your-domain.com/",
  },
  alternates: {
    canonical: "https://your-domain.com/",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${openSans.variable}`}>
      <body
        suppressHydrationWarning
        className={`${openSans.className} font-sans antialiased`}
      >
        <ThemeProvider>
          <LocaleProvider>
            <AuthProvider>{children}</AuthProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
