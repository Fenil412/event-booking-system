import { Outlet } from 'react-router-dom';
import { FestiveSnowfall } from '@/components/animations/BackgroundEffects.jsx';
import PageAmbientBackground from '@/components/animations/PageAmbientBackground.jsx';
import Footer from '@/components/layout/Footer.jsx';
import Navbar from '@/components/navigation/Navbar.jsx';

export function PublicLayout() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-surface-bg text-ink-primary">
      <PageAmbientBackground variant="public" />
      <FestiveSnowfall fixed />
      <Navbar />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
