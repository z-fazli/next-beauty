// app/layout.js
import "./globals.css";
import Header from "@/components/Header";
import DesktopHeader from "@/components/DesktopHeader";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import AuthModals from "@/components/auth/AuthModals";
// import Toaster from "@/components/Toaster";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { SearchProvider } from "@/context/SearchContext";
import { LoginModalProvider } from "@/context/LoginModalContext";
import { CartProvider } from "@/context/CartContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { CompareProvider } from "@/context/CompareContext";
import { ConfirmProvider } from "@/context/ConfirmContext";

export const metadata = {
  title: {
    default: "بیوتی شاپ | فروشگاه لوازم آرایشی",
    template: "%s | بیوتی شاپ",
  },
  description:
    "خرید آنلاین انواع لوازم آرایشی، محصولات مراقبت پوست و مو با بهترین قیمت و ضمانت اصالت کالا",
  keywords: [
    "لوازم آرایشی",
    "محصولات زیبایی",
    "مراقبت پوست",
    "آرایش صورت",
    "فروشگاه آنلاین",
  ],
  authors: [{ name: "Beauty Shop Team" }],
  creator: "Beauty Shop",
  publisher: "Beauty Shop",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "بیوتی شاپ",
    title: "بیوتی شاپ | فروشگاه لوازم آرایشی",
    description: "خرید آنلاین لوازم آرایشی با بهترین قیمت",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white text-zinc-800 antialiased">
     <AuthProvider>
  <ToastProvider>
    <SearchProvider>
      <CartProvider>
        <LoginModalProvider>
          <FavoritesProvider>
            <CompareProvider>
              <ConfirmProvider>
                <Header />
                <DesktopHeader />

                <main className="flex-1 w-full min-h-[calc(100vh-200px)]">
                  {children}
                </main>

                <Footer />
                <MobileBottomNav />
                <AuthModals />
              </ConfirmProvider>
            </CompareProvider>
          </FavoritesProvider>
        </LoginModalProvider>
      </CartProvider>
    </SearchProvider>
  </ToastProvider>
</AuthProvider>

       
      </body>
    </html>
  );
}