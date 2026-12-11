import { Outlet } from 'react-router-dom';
import Footer from '@/components/layout/Footer.jsx';
import Navbar from '@/components/navigation/Navbar.jsx';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-surface-bg text-ink-primary">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
