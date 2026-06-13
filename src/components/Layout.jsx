/**
 * 全局布局组件
 * 包含顶部导航栏、底部信息栏、路由出口
 * 响应式适配：桌面端 + 平板/移动端
 */
import { Layout as AntLayout, Menu, Button, Dropdown, Avatar, Badge, Drawer, Space } from 'antd';
import {
  HomeOutlined, BookOutlined, HeartOutlined, UserOutlined,
  MenuOutlined, BulbOutlined, SettingOutlined, LogoutOutlined,
  HistoryOutlined, ReadOutlined, StarOutlined, AppstoreOutlined,
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import SearchBar from './SearchBar';

const { Header, Content, Footer } = AntLayout;

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 桌面端导航菜单项
  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: '首页' },
    { key: '/books', icon: <BookOutlined />, label: '图书浏览' },
    { key: '/recommend', icon: <BulbOutlined />, label: '为你推荐' },
  ];

  // 用户下拉菜单
  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
    { key: 'favorites', icon: <HeartOutlined />, label: '我的收藏' },
    { key: 'borrows', icon: <ReadOutlined />, label: '我的借阅' },
    { key: 'history', icon: <HistoryOutlined />, label: '浏览历史' },
    { type: 'divider' },
    ...(user?.role === 'admin' ? [
      { key: 'admin', icon: <SettingOutlined />, label: '后台管理' },
      { type: 'divider' },
    ] : []),
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ];

  // 处理菜单点击
  const handleMenuClick = ({ key }) => {
    if (key === 'logout') {
      logout();
      navigate('/');
    } else if (key === 'profile') {
      navigate('/profile');
    } else if (key === 'favorites') {
      navigate('/profile?tab=favorites');
    } else if (key === 'borrows') {
      navigate('/profile?tab=borrows');
    } else if (key === 'history') {
      navigate('/profile?tab=history');
    } else if (key === 'admin') {
      navigate('/admin');
    } else {
      navigate(key);
    }
  };

  // 移动端抽屉菜单
  const mobileMenuItems = [
    ...menuItems,
    ...(isLoggedIn ? [
      { key: '/profile', icon: <UserOutlined />, label: '个人中心' },
      { key: '/profile?tab=favorites', icon: <HeartOutlined />, label: '我的收藏' },
      ...(user?.role === 'admin' ? [{ key: '/admin', icon: <SettingOutlined />, label: '后台管理' }] : []),
    ] : []),
  ];

  return (
    <AntLayout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      {/* ==================== 顶部导航栏 ==================== */}
      <Header
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: isMobile ? '0 12px' : '0 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
        }}
      >
        {/* Logo + 导航 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flex: 1 }}>
          {/* Logo */}
          <div
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <BookOutlined style={{ fontSize: 28, color: '#fff' }} />
            <span style={{ color: '#fff', fontSize: 20, fontWeight: 700, whiteSpace: 'nowrap' }}>
              BookHub
            </span>
          </div>

          {/* 桌面端菜单 */}
          {!isMobile && (
            <Menu
              mode="horizontal"
              selectedKeys={[location.pathname]}
              items={menuItems}
              onClick={handleMenuClick}
              style={{
                background: 'transparent',
                borderBottom: 'none',
                flex: 1,
                minWidth: 0,
              }}
              theme="dark"
            />
          )}

          {/* 移动端汉堡菜单按钮 */}
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined style={{ color: '#fff', fontSize: 20 }} />}
              onClick={() => setDrawerOpen(true)}
            />
          )}
        </div>

        {/* 右侧：搜索框 + 用户 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {!isMobile && (
            <SearchBar style={{ width: 280 }} />
          )}

          {isLoggedIn ? (
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleMenuClick }}
              placement="bottomRight"
            >
              <Space style={{ cursor: 'pointer', color: '#fff' }}>
                <Badge count={0} size="small">
                  <Avatar
                    src={user?.avatar}
                    icon={!user?.avatar && <UserOutlined />}
                    style={{ background: '#87d068' }}
                  />
                </Badge>
                {!isMobile && <span style={{ color: '#fff', fontSize: 14 }}>{user?.nickname || user?.username}</span>}
              </Space>
            </Dropdown>
          ) : (
            <Space>
              <Button type="text" style={{ color: '#fff' }} onClick={() => navigate('/login')}>
                登录
              </Button>
              <Button
                type="primary"
                ghost
                onClick={() => navigate('/register')}
              >
                注册
              </Button>
            </Space>
          )}
        </div>
      </Header>

      {/* ==================== 移动端搜索栏 ==================== */}
      {isMobile && (
        <div style={{ padding: '12px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
          <SearchBar />
        </div>
      )}

      {/* ==================== 主要内容区 ==================== */}
      <Content style={{ padding: isMobile ? 12 : 24, maxWidth: 1400, margin: '0 auto', width: '100%' }}>
        <Outlet />
      </Content>

      {/* ==================== 底部信息栏 ==================== */}
      <Footer style={{ textAlign: 'center', background: '#fff', color: '#999', padding: '16px 0', fontSize: 13 }}>
        BookHub 图书推荐系统 ©2024 | React + Ant Design 课程设计项目
      </Footer>

      {/* ==================== 移动端抽屉菜单 ==================== */}
      <Drawer
        title="导航菜单"
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={260}
      >
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={mobileMenuItems}
          onClick={({ key }) => {
            handleMenuClick({ key });
            setDrawerOpen(false);
          }}
          style={{ border: 'none' }}
        />
        {isLoggedIn ? (
          <div style={{ padding: '16px', borderTop: '1px solid #f0f0f0' }}>
            <Button
              danger
              block
              icon={<LogoutOutlined />}
              onClick={() => { logout(); navigate('/'); setDrawerOpen(false); }}
            >
              退出登录
            </Button>
          </div>
        ) : (
          <div style={{ padding: '16px', borderTop: '1px solid #f0f0f0' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button block onClick={() => { navigate('/login'); setDrawerOpen(false); }}>登录</Button>
              <Button block type="primary" onClick={() => { navigate('/register'); setDrawerOpen(false); }}>注册</Button>
            </Space>
          </div>
        )}
      </Drawer>
    </AntLayout>
  );
}
