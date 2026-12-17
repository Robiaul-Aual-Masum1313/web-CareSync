import { ThemeProvider } from "next-themes";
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
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
