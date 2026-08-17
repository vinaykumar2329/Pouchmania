import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Purchase from './pages/Purchase';
import Workers from './pages/Workers';
import Products from './pages/Products';
import Pricing from './pages/Pricing';
import Production from './pages/Production';
import Sales from './pages/Sales';
import Reports from './pages/Reports';
import WorkerDashboard from './pages/WorkerDashboard';
import WorkerProduction from './pages/WorkerProduction';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'WORKER' ? '/worker' : '/'} />;
  }
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'WORKER' ? '/worker' : '/'} /> : <Login />} />
      <Route path="/" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="purchase" element={<Purchase />} />
        <Route path="workers" element={<Workers />} />
        <Route path="products" element={<Products />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="production" element={<Production />} />
        <Route path="sales" element={<Sales />} />
        <Route path="reports" element={<Reports />} />
      </Route>
      <Route path="/worker" element={
        <ProtectedRoute allowedRoles={['WORKER']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<WorkerDashboard />} />
        <Route path="production" element={<WorkerProduction />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;