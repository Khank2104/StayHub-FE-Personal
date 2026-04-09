import React from 'react';
import { Layout, Menu, Typography } from 'antd';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  DashboardOutlined,
  HomeOutlined,
  UserOutlined,
  FileTextOutlined,
  SettingOutlined,
  CopyOutlined,
} from '@ant-design/icons';

const { Sider } = Layout;

const Sidebar = ({ collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const userStr = localStorage.getItem('user');
  let userRole = 'admin';
  try {
    if (userStr) {
      const userObj = JSON.parse(userStr);
      if (userObj && userObj.role) {
        userRole = userObj.role;
      }
    }
  } catch (e) {}

  const allMenuItems = [
    {
      key: '/',
      icon: <DashboardOutlined className="!text-lg" />,
      label: <Link to="/">Tổng quan</Link>,
      roles: ['admin', 'user', 'tenant']
    },
    {
      key: '/users',
      icon: <UserOutlined className="!text-lg" />,
      label: <Link to="/users">Quản lý người dùng</Link>,
      roles: ['admin']
    },
    {
      key: '/rooms',
      icon: <HomeOutlined className="!text-lg" />,
      label: <Link to="/rooms">Quản lý phòng</Link>,
      roles: ['admin', 'user', 'tenant']
    },
    {
      key: '/contracts',
      icon: <FileTextOutlined className="!text-lg" />,
      label: <Link to="/contracts">Hợp đồng</Link>,
      roles: ['admin', 'user', 'tenant']
    },
    {
      key: '/invoices',
      icon: <FileTextOutlined className="!text-lg" />,
      label: <Link to="/invoices">Hóa đơn & Thanh toán</Link>,
      roles: ['admin', 'user', 'tenant']
    },
    {
      key: '/utilities',
      icon: <CopyOutlined className="!text-lg" />,
      label: <Link to="/utilities">Chỉ số điện nước</Link>,
      roles: ['admin']
    },
    {
      key: '/settings',
      icon: <SettingOutlined className="!text-lg" />,
      label: <Link to="/settings">Cài đặt hệ thống</Link>,
      roles: ['admin']
    },
  ];

  const menuItems = allMenuItems.filter(item => {
    if (userRole === 'admin' || userRole === 'Admin') return true;
    return item.roles?.includes(userRole) || item.roles?.includes('user');
  });

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={(value) => setCollapsed(value)}
      theme="light"
      className="shadow-xl"
      width={260}
      style={{ overflow: 'auto', height: '100vh', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 1000 }}
    >
      <div className="flex items-center justify-center h-20 border-b border-gray-100 px-4 whitespace-nowrap overflow-hidden sticky top-0 bg-white z-10">
        <div
          className="min-w-[40px] w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center mr-3 shrink-0 shadow-lg shadow-indigo-100 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <HomeOutlined className="text-white text-xl" />
        </div>
        {!collapsed && <span className="text-xl font-bold tracking-tight text-gray-800 animate-in fade-in duration-300">STAY<span className="text-indigo-600">HUB</span></span>}
      </div>

      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[location.pathname]}
        className="mt-4 border-none px-2"
        items={menuItems}
      />
    </Sider>
  );
};

export default Sidebar;
