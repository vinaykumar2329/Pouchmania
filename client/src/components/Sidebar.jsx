import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './FormElements';
import { X } from 'lucide-react';

const Sidebar = ({ onClose }) => {
  const { user, logout } = useAuth();

  const adminNavItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/purchase', label: 'Purchase' },
    { path: '/workers', label: 'Workers' },
    { path: '/products', label: 'Products' },
    { path: '/pricing', label: 'Pricing' },
    { path: '/production', label: 'Production' },
    { path: '/sales', label: 'Sales' },
    { path: '/reports', label: 'Reports' },
  ];

  const workerNavItems = [
    { path: '/worker', label: 'My Dashboard' },
    { path: '/worker/production', label: 'Production' },
  ];

  const navItems = user?.role === 'WORKER' ? workerNavItems : adminNavItems;

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen flex flex-col">
      <div className="p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">PouchApp</h1>
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded-md hover:bg-gray-700"
        >
          <X size={20} />
        </button>
      </div>
      <nav className="mt-8 flex-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            onClick={onClose}
            className={({ isActive }) =>
              `block px-4 py-3 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4">
        <p className="text-sm text-gray-400">Logged in as: {user?.name || user?.email}</p>
        <p className="text-xs text-gray-500 mb-2">{user?.role === 'WORKER' ? 'Worker' : 'Admin'}</p>
        <Button variant="dangerSolid" onClick={logout} className="mt-2 w-full">
          Logout
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;
