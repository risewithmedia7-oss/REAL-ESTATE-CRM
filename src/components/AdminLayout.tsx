import { Outlet } from 'react-router-dom';
import AdminNavbar from '@/components/AdminNavbar';

const AdminLayout = () => {
  return (
    <div className="admin-theme min-h-screen bg-background">
      <AdminNavbar />
      <div className="pt-16">
        <main className="mx-auto max-w-7xl overflow-auto px-4 py-8 md:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
