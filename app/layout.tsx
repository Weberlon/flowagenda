import './globals.css';
import { CookieConsentBanner } from '@/components/lgpd/CookieConsentBanner';

export const metadata = {
  title: 'FlowAgenda',
  description: 'Sistema de Agendamento Inteligente',
  icons: {
    icon: '/icon.png',
    apple: '/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body
        className="min-h-screen bg-slate-50 antialiased font-sans text-slate-900"
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      >
        {children}
        <CookieConsentBanner />
      </body>
    </html>
  );
}
