import { useRouter } from 'next/router';
import Header from './Header';
import Footer from './Footer';
import EmailPromptManager from '@/components/auth/EmailPromptManager';
import { RECORDER_WINDOW_PATH } from '@/lib/problemReport';
import { isHomePath } from '@/config/homeVariants';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  
  // Shopify embedded app - no layout at all. Nor the small recorder window "Report a problem" opens.
  if (router.pathname === '/shopify/embedded' || router.pathname === RECORDER_WINDOW_PATH) {
    return <>{children}</>;
  }

  // The homepage carries its own top bar and footer; the site header on top of that would be two
  // navs. It keeps the email prompt like any page.
  if (isHomePath(router.pathname)) {
    return (
      <div className="min-h-screen">
        <EmailPromptManager children={children} />
      </div>
    );
  }

  // Don't use main layout for plugin pages
  if (router.pathname === '/contract-create') {
    return (
      <div className="min-h-screen bg-gray-50">
        <EmailPromptManager children={children} />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-secondary-900 transition-colors">
      <Header />
      <main className="flex-grow pb-20">
        <EmailPromptManager children={children} />
      </main>
      <Footer />
    </div>
  );
}