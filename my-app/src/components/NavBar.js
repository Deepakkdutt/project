import { useState } from 'react';
import { useUser } from '@auth0/nextjs-auth0';
import { Layout, Menu, Avatar, Dropdown, Typography, Button, Space } from 'antd';
import { 
  ClockCircleOutlined, 
  UserOutlined, 
  LogoutOutlined, 
  DashboardOutlined,
  BarChartOutlined,
  SettingOutlined,
  MenuOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useApp } from '../context/AppContext';

const { Header } = Layout;
const { Text } = Typography;

export default function NavBar() {
  const { user } = useUser();
  const router = useRouter();
  const { isOnline } = useApp();
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
      onClick: () => router.push('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
      onClick: () => router.push('/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sign Out',
      onClick: () => router.push('/api/auth/logout'),
    },
  ];

  const navigationItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      onClick: () => router.push('/dashboard'),
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: 'Analytics',
      onClick: () => router.push('/analytics'),
    },
  ];

  return (
    <Header className="bg-white shadow-sm px-4 md:px-6">
      <div className="flex items-center justify-between h-full max-w-7xl mx-auto">
        {/* Logo */}
        <div className="flex items-center space-x-3">
          <ClockCircleOutlined className="text-2xl text-blue-600" />
          <Typography.Title level={4} className="m-0 text-gray-800 hidden sm:block">
            ClockApp
          </Typography.Title>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          <Menu
            mode="horizontal"
            selectedKeys={[router.pathname.split('/')[1] || 'dashboard']}
            items={navigationItems}
            className="border-none bg-transparent"
          />
        </div>

        {/* User Section */}
        <div className="flex items-center space-x-4">
          {/* Online Status Indicator */}
          <div className="hidden sm:flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
            <Text type="secondary" className="text-sm">
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </div>

          {/* User Dropdown */}
          <Dropdown
            menu={{ items: userMenuItems }}
            placement="bottomRight"
            trigger={['click']}
          >
            <div className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded">
              <Avatar 
                src={user?.picture} 
                icon={<UserOutlined />}
                size="small"
              />
              <Text className="hidden sm:block font-medium">
                {user?.name || user?.email}
              </Text>
            </div>
          </Dropdown>

          {/* Mobile Menu Button */}
          <Button
            type="text"
            icon={<MenuOutlined />}
            className="md:hidden"
            onClick={() => setMobileMenuVisible(!mobileMenuVisible)}
          />
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuVisible && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
          <Menu
            mode="vertical"
            selectedKeys={[router.pathname.split('/')[1] || 'dashboard']}
            items={navigationItems}
            className="border-none"
            onClick={() => setMobileMenuVisible(false)}
          />
        </div>
      )}
    </Header>
  );
}