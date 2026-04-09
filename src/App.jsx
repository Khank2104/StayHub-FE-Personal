import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import HomePage from './pages/dashboard-page';
import LoginPage from './pages/login-page';
import RegisterPage from './pages/register-page';
import RoomListPage from './pages/list-room-page';
import TenantPage from './pages/tenant-page';
import UserPage from './pages/user-page';
import MeterReadingPage from './pages/meter-readiang-page';
import MainLayout from './layouts/MainLayout';
import ContractPage from './pages/contract-page';
import InvoicePage from './pages/invoices-page';
import SettingPage from './pages/setting-page';
import DashboardPage from './pages/dashboard-page';
import HomepageUser from './pages/homepage-user';
import InvoiceUserPage from './pages/invoice-user-page';
import ContractUserPage from './pages/contract-user-page';
import RoomUserPage from './pages/room-user-page';

const RoomRouter = () => {
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    if (userStr) user = JSON.parse(userStr);
  } catch (e) {}

  if (user && (user.role === 'user' || user.role === 'tenant')) {
    return <RoomUserPage />;
  }
  return <RoomListPage />;
};

const ContractRouter = () => {
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    if (userStr) user = JSON.parse(userStr);
  } catch (e) {}

  if (user && (user.role === 'user' || user.role === 'tenant')) {
    return <ContractUserPage />;
  }
  return <ContractPage />;
};

const InvoiceRouter = () => {
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    if (userStr) user = JSON.parse(userStr);
  } catch (e) {}

  if (user && (user.role === 'user' || user.role === 'tenant')) {
    return <InvoiceUserPage />;
  }
  return <InvoicePage />;
};

const HomeRouter = () => {
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    if (userStr) user = JSON.parse(userStr);
  } catch (e) {}

  if (user && (user.role === 'user' || user.role === 'tenant')) {
    return <HomepageUser />;
  }
  return <DashboardPage />;
};

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5', // Indigo-600
          borderRadius: 12,
          fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
          <Route path="/" element={<HomeRouter />} />
            <Route path="/rooms" element={<RoomRouter />} />
            <Route path="/users" element={<UserPage />} />
            {/* <Route path="/tenants" element={<TenantPage />} /> */}
            <Route path="/invoices" element={<InvoiceRouter />} />
            <Route path="/contracts" element={<ContractRouter />} />
            <Route path="/utilities" element={<MeterReadingPage />} />
            <Route path="/settings" element={<SettingPage />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          {/* Mặc định chuyển về home nếu không tìm thấy path */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
