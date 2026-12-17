import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import { Header, Footer } from "@/components/site-layout";
import "./globals.css";

export const metadata = {
  title: "CareSync | Specialist care",
  description: "Find specialists and schedule online or in-person consultations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" storageKey="caresync-theme" defaultTheme="system" disableTransitionOnChange>
          <Toaster position="top-center" />
          <Header />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}


