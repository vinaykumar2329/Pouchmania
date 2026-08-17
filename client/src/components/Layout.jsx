import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';

const pageTitles = {
  '/': 'Dashboard',
  '/purchase': 'Purchases',
  '/workers': 'Workers',
  '/products': 'Products',
  '/pricing': 'Pricing',
  '/production': 'Production',
  '/sales': 'Sales',
  '/reports': 'Reports',
  '/worker': 'My Dashboard',
  '/worker/production': 'Production'
};

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const currentTitle = pageTitles[location.pathname] || 'PouchApp';

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - hidden on mobile by default */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 transform transition-transform duration-300 ease-in-out
        lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top navbar */}
        <div className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 rounded-md hover:bg-gray-100 lg:hidden"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">{currentTitle}</h1>
          </div>
        </div>

        {/* Content area - NO padding on mobile, padding on desktop */}
        <div className="flex-1 overflow-auto p-0 sm:p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Layout;
