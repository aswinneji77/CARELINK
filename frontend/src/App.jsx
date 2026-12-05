// All routes. Each role only gets its own pages (ProtectedRoute checks the role).
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Login from './pages/Login';
import Register from './pages/Register';

import Profile from './pages/Profile';
import CreateRequest from './pages/CreateRequest';
import MyRequests from './pages/MyRequests';
import RequestDetails from './pages/RequestDetails';
import Notifications from './pages/Notifications';
import Payments from './pages/Payments';
import AvailableRequests from './pages/AvailableRequests';
import Availability from './pages/Availability';

import ElderlyDashboard from './pages/ElderlyDashboard';
import FamilyMembers from './pages/FamilyMembers';
import FamilyDashboard from './pages/FamilyDashboard';
import ElderProfile from './pages/ElderProfile';
import VolunteerDashboard from './pages/VolunteerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';

import AdminDashboard from './pages/AdminDashboard';
import Accounts from './pages/Accounts';
import AdminRequests from './pages/AdminRequests';
import AdminPayments from './pages/AdminPayments';
import Categories from './pages/Categories';
import Reports from './pages/Reports';

// [path, page] for each role
const ROUTES = {
  elderly: [['', <ElderlyDashboard />], ['profile', <Profile />], ['create-request', <CreateRequest />], ['requests', <MyRequests />],
    ['requests/:id', <RequestDetails />], ['payments', <Payments />], ['family', <FamilyMembers />], ['notifications', <Notifications />]],
  family: [['', <FamilyDashboard />], ['elder', <ElderProfile />], ['create-request', <CreateRequest />], ['requests', <MyRequests title="Requests" />],
    ['requests/:id', <RequestDetails />], ['payments', <Payments />], ['notifications', <Notifications />], ['profile', <Profile />]],
  volunteer: [['', <VolunteerDashboard />], ['available', <AvailableRequests />], ['requests', <MyRequests />], ['requests/:id', <RequestDetails />],
    ['availability', <Availability />], ['notifications', <Notifications />], ['profile', <Profile />]],
  provider: [['', <ProviderDashboard />], ['available', <AvailableRequests />], ['services', <MyRequests title="My Services" filter="active" />],
    ['history', <MyRequests title="Service History" filter="completed" />], ['requests/:id', <RequestDetails />], ['payments', <Payments />],
    ['notifications', <Notifications />], ['profile', <Profile />]],
  admin: [['', <AdminDashboard />], ['users', <Accounts type="users" />], ['families', <Accounts type="families" />],
    ['volunteers', <Accounts type="volunteers" />], ['providers', <Accounts type="providers" />], ['requests', <AdminRequests />],
    ['payments', <AdminPayments />], ['categories', <Categories />], ['reports', <Reports />]],
};

const Public = ({ children }) => (<><Navbar />{children}<Footer /></>);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Public><Home /></Public>} />
      <Route path="/about" element={<Public><About /></Public>} />
      <Route path="/services" element={<Public><Services /></Public>} />
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />

      {Object.keys(ROUTES).map((role) => (
        <Route key={role} path={`/${role}`}
          element={<ProtectedRoute roles={[role]}><DashboardLayout /></ProtectedRoute>}>
          {ROUTES[role].map(([path, page]) => (
            path === '' ? <Route key="index" index element={page} /> : <Route key={path} path={path} element={page} />
          ))}
        </Route>
      ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
