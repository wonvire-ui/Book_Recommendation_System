/**
 * 个人中心页面
 * 包含：基本信息、我的借阅、我的收藏、我的书单、浏览历史、修改密码
 */
import {
  Card, Row, Col, Avatar, Tabs, List, Button, Tag, Empty,
  message, Modal, Input, Descriptions, Badge, Space, Popconfirm, Form,
} from 'antd';
import {
  UserOutlined, BookOutlined, HeartOutlined, HistoryOutlined,
  ReadOutlined, EditOutlined, LogoutOutlined, ClockCircleOutlined,
  DeleteOutlined, StarOutlined, FolderOutlined,
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import {
  getFavorites, removeFavorite,
  getMyBorrows, returnBorrow,
  getHistory, clearHistory,
  getBooklists, removeBooklist, addBookToBooklist,
} from '../utils/storage';

export default function Profile() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logout, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'info');
  const [favorites, setFavorites] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [history, setHistory] = useState([]);
  const [booklists, setBooklists] = useState([]);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 加载数据
  useEffect(() => {
    setFavorites(getFavorites());
    setBorrows(getMyBorrows());
    setHistory(getHistory());
    setBooklists(getBooklists());
  }, [activeTab]);

  // 归还图书
  const handleReturn = (borrowId) => {
    returnBorrow(borrowId);
    setBorrows(getMyBorrows());
    message.success('归还成功');
  };

  // 清空历史
  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
    message.success('浏览历史已清空');
  };

  // 修改密码
  const handleChangePassword = (values) => {
    // 模拟修改密码
    message.success('密码修改成功');
    setPasswordModalOpen(false);
  };

  // 删除书单
  const handleDeleteBooklist = (listId) => {
    removeBooklist(listId);
    setBooklists(getBooklists());
    message.success('书单已删除');
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  // Tab 配置
  const tabItems = [
    { key: 'info', label: <><UserOutlined /> 基本信息</> },
    { key: 'borrows', label: <><ReadOutlined /> 我的借阅 <Badge count={borrows.filter(b => b.status === 'borrowing').length} size="small" /></> },
    { key: 'favorites', label: <><HeartOutlined /> 我的收藏 ({favorites.length})</> },
    { key: 'booklists', label: <><FolderOutlined /> 我的书单 ({booklists.length})</> },
    { key: 'history', label: <><HistoryOutlined /> 浏览历史 ({history.length})</> },
  ];

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      {/* 用户头部信息 */}
      <Card style={{ borderRadius: 16, marginBottom: 24, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Row align="middle" gutter={[24, 16]}>
          <Col>
            <Avatar
              size={80}
              src={user.avatar}
              icon={<UserOutlined />}
              style={{ border: '3px solid rgba(255,255,255,0.3)' }}
            />
          </Col>
          <Col flex={1}>
            <h2 style={{ color: '#fff', margin: '0 0 4px', fontSize: 24 }}>{user.nickname || user.username}</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0 }}>@{user.username} · {user.role === 'admin' ? '管理员' : '普通用户'}</p>
          </Col>
          <Col>
            <Button
              danger
              icon={<LogoutOutlined />}
              onClick={() => { logout(); navigate('/'); }}
              style={{ borderRadius: 8 }}
            >
              退出登录
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Tab 内容区 */}
      <Card style={{ borderRadius: 16 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
        />

        {/* ==================== 基本信息 ==================== */}
        {activeTab === 'info' && (
          <div>
            <Descriptions bordered column={1} style={{ marginBottom: 24 }}>
              <Descriptions.Item label="用户名">{user.username}</Descriptions.Item>
              <Descriptions.Item label="昵称">{user.nickname}</Descriptions.Item>
              <Descriptions.Item label="角色">
                <Tag color={user.role === 'admin' ? 'red' : 'blue'}>{user.role === 'admin' ? '管理员' : '普通用户'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="邮箱">{user.email || '未设置'}</Descriptions.Item>
              <Descriptions.Item label="手机号">{user.phone || '未设置'}</Descriptions.Item>
              <Descriptions.Item label="注册时间">{user.registerDate}</Descriptions.Item>
            </Descriptions>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => setPasswordModalOpen(true)}
              style={{ borderRadius: 8 }}
            >
              修改密码
            </Button>
          </div>
        )}

        {/* ==================== 我的借阅 ==================== */}
        {activeTab === 'borrows' && (
          borrows.length === 0 ? (
            <Empty description="暂无借阅记录" />
          ) : (
            <List
              dataSource={borrows}
              renderItem={item => (
                <List.Item
                  actions={[
                    item.status === 'borrowing' && (
                      <Popconfirm
                        title="确认归还该书？"
                        onConfirm={() => handleReturn(item.id)}
                        okText="确认归还"
                      >
                        <Button type="primary" size="small">归还</Button>
                      </Popconfirm>
                    ),
                  ].filter(Boolean)}
                >
                  <List.Item.Meta
                    avatar={
                      <img
                        src={item.bookCover || 'https://picsum.photos/seed/bb/40/56'}
                        style={{ width: 40, height: 56, borderRadius: 4, objectFit: 'cover' }}
                        onError={e => { e.target.src = 'https://picsum.photos/seed/bb/40/56'; }}
                      />
                    }
                    title={
                      <span style={{ cursor: 'pointer' }} onClick={() => navigate(`/books/${item.bookId}`)}>
                        {item.bookTitle}
                      </span>
                    }
                    description={
                      <div>
                        <span>借阅日期：{item.borrowDate} · 到期：{item.dueDate}</span>
                        {item.returnDate && <span> · 归还：{item.returnDate}</span>}
                      </div>
                    }
                  />
                  <Tag
                    color={item.status === 'borrowing' ? 'blue' : item.status === 'overdue' ? 'red' : 'green'}
                  >
                    {item.status === 'borrowing' ? '借阅中' : item.status === 'overdue' ? '已逾期' : '已归还'}
                  </Tag>
                </List.Item>
              )}
            />
          )
        )}

        {/* ==================== 我的收藏 ==================== */}
        {activeTab === 'favorites' && (
          favorites.length === 0 ? (
            <Empty description="还没有收藏图书，去浏览图书吧" />
          ) : (
            <List
              dataSource={favorites}
              renderItem={item => (
                <List.Item
                  actions={[
                    <Button
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => {
                        removeFavorite(item.id);
                        setFavorites(getFavorites());
                      }}
                    >
                      取消收藏
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <img
                        src={item.cover}
                        style={{ width: 50, height: 70, borderRadius: 6, objectFit: 'cover', cursor: 'pointer' }}
                        onClick={() => navigate(`/books/${item.id}`)}
                        onError={e => { e.target.src = 'https://picsum.photos/seed/ff/50/70'; }}
                      />
                    }
                    title={
                      <span style={{ cursor: 'pointer' }} onClick={() => navigate(`/books/${item.id}`)}>
                        {item.title}
                      </span>
                    }
                    description={`${item.author} / ${item.publisher}`}
                  />
                </List.Item>
              )}
            />
          )
        )}

        {/* ==================== 我的书单 ==================== */}
        {activeTab === 'booklists' && (
          booklists.length === 0 ? (
            <Empty description="还没有创建书单" />
          ) : (
            <List
              dataSource={booklists}
              renderItem={list => (
                <List.Item
                  actions={[
                    <Button danger size="small" icon={<DeleteOutlined />}
                      onClick={() => handleDeleteBooklist(list.id)}>删除</Button>,
                  ]}
                >
                  <List.Item.Meta
                    title={<span style={{ fontWeight: 600 }}>📁 {list.name}</span>}
                    description={`${list.books.length} 本书 · 创建于 ${new Date(list.createTime).toLocaleDateString()}`}
                  />
                </List.Item>
              )}
            />
          )
        )}

        {/* ==================== 浏览历史 ==================== */}
        {activeTab === 'history' && (
          history.length === 0 ? (
            <Empty description="暂无浏览记录" />
          ) : (
            <>
              <div style={{ marginBottom: 16, textAlign: 'right' }}>
                <Popconfirm title="确认清空所有浏览记录？" onConfirm={handleClearHistory}>
                  <Button danger size="small" icon={<DeleteOutlined />}>清空历史</Button>
                </Popconfirm>
              </div>
              <List
                dataSource={history}
                renderItem={item => (
                  <List.Item
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/books/${item.id}`)}
                  >
                    <List.Item.Meta
                      avatar={
                        <img
                          src={item.cover}
                          style={{ width: 40, height: 56, borderRadius: 4, objectFit: 'cover' }}
                          onError={e => { e.target.src = 'https://picsum.photos/seed/hh/40/56'; }}
                        />
                      }
                      title={item.title}
                      description={
                        <span>
                          <ClockCircleOutlined /> {item.viewTime ? new Date(item.viewTime).toLocaleString() : ''}
                        </span>
                      }
                    />
                  </List.Item>
                )}
              />
            </>
          )
        )}
      </Card>

      {/* ==================== 修改密码弹窗 ==================== */}
      <Modal
        title="修改密码"
        open={passwordModalOpen}
        onCancel={() => setPasswordModalOpen(false)}
        footer={null}
        width={400}
      >
        <Form onFinish={handleChangePassword} layout="vertical">
          <Form.Item name="oldPassword" label="原密码" rules={[{ required: true, message: '请输入原密码' }]}>
            <Input.Password placeholder="原密码" />
          </Form.Item>
          <Form.Item name="newPassword" label="新密码" rules={[{ required: true, min: 6, message: '密码至少6位' }]}>
            <Input.Password placeholder="新密码" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="确认新密码"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: '请确认新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                  return Promise.reject(new Error('两次密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="确认新密码" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block style={{ borderRadius: 8 }}>确认修改</Button>
        </Form>
      </Modal>
    </div>
  );
}
