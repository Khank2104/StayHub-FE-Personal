import { Layout, Typography, Button, Input, Badge, Space, Avatar, Tag, Breadcrumb, Dropdown } from 'antd';
import {
  SearchOutlined,
  BellOutlined,
  SettingOutlined,
  QuestionCircleOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import useAuth from '../hooks/use-auth';

const { Header: AntHeader } = Layout;
const { Title, Text } = Typography;

const Header = () => {
  const { logout } = useAuth();
  
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { name: 'Admin StayHub' };

  const menuItems = [
    {
      key: 'profile',
      label: 'Thông tin tài khoản',
      icon: <UserOutlined />,
    },
    {
      key: 'settings',
      label: 'Cài đặt',
      icon: <SettingOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Đăng xuất',
      danger: true,
      icon: <LogoutOutlined />,
      onClick: logout,
    },
  ];

  return (
    <AntHeader 
      style={{ background: '#fff' }} 
      className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-8 flex items-center justify-between border-b border-gray-100 h-16 shadow-none transition-all"
    >
      {/* Left: Branding & Breadcrumbs */}
      <div className="flex items-center gap-6">
        <div className="flex flex-col justify-center">
            <Breadcrumb 
                items={[
                    { title: <Text className="text-gray-400 text-xs font-medium">Hệ thống</Text> },
                    { title: <Text className="text-gray-900 text-xs font-bold">Dashboard</Text> },
                ]}
            />
        </div>
      </div>
      
      {/* Center: Search (Refined) */}
      <div className="flex-1 max-w-xl px-12">
        <Input 
          placeholder="Tìm kiếm nhanh..." 
          prefix={<SearchOutlined className="text-gray-400 mr-2" />} 
          suffix={
            <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-gray-50 border border-gray-200 rounded text-[10px] text-gray-400 font-bold select-none cursor-default">
              <span className="text-[8px] opacity-60">⌘</span>K
            </div>
          }
          className="bg-gray-50 border-none rounded-xl h-10 hover:bg-gray-100 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 transition-all text-sm"
        />
      </div>
      
      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-3">
        <Space size={2} className="mr-2">
          <Button type="text" shape="circle" icon={<QuestionCircleOutlined className="text-gray-400 text-lg" />} />
        </Space>
        
        <div className="w-[1px] h-6 bg-gray-200 mx-2" />
        
        <Dropdown menu={{ items: menuItems }} placement="bottomRight" arrow>
          <div className="flex items-center gap-3 pl-2 cursor-pointer group hover:bg-gray-50 p-1.5 rounded-xl transition-all">
            <div className="flex flex-col text-right">
              <Text className="font-bold text-gray-900 text-sm leading-none mb-1 group-hover:text-indigo-600 transition-colors">{user.name}</Text>
            </div>
            <div className="relative">
              <Avatar 
                  size={40} 
                  className="bg-indigo-600 shadow-sm flex items-center justify-center font-bold border border-white"
              >
                  {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
              </Avatar>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
            </div>
          </div>
        </Dropdown>
      </div>
    </AntHeader>
  );
};


export default Header;
