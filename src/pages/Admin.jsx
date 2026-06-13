/**
 * 管理员后台页面
 * 图书管理、用户管理、借阅管理、数据看板、推荐管理
 */
import {
  Card, Row, Col, Tabs, Table, Button, Tag, Statistic, Modal,
  Form, Input, InputNumber, Select, message, Popconfirm, Space,
  Descriptions, Badge, Empty,
} from 'antd';
import {
  BookOutlined, UserOutlined, ReadOutlined, DashboardOutlined,
  SettingOutlined, PlusOutlined, EditOutlined, DeleteOutlined,
  BarChartOutlined, PieChartOutlined,
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../store/AuthContext';
import ReactECharts from 'echarts-for-react';

export default function Admin() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [stats, setStats] = useState(null);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 检查管理员权限
  useEffect(() => {
    if (user && user.role !== 'admin') {
      message.error('无权访问管理后台');
      navigate('/');
    }
  }, [user]);

  // 加载数据
  const fetchData = async () => {
    setLoading(true);
    try {
      const [booksRes, usersRes, borrowsRes, statsRes] = await Promise.all([
        axios.get('/api/books', { params: { pageSize: 100 } }),
        axios.get('/api/admin/users'),
        axios.get('/api/admin/borrows'),
        axios.get('/api/admin/stats'),
      ]);
      setBooks((booksRes.data?.data?.list || booksRes.data?.list || booksRes.data || []));
      setUsers((usersRes.data?.data || usersRes.data || []));
      setBorrows((borrowsRes.data?.data || borrowsRes.data || []));
      setStats((statsRes.data?.data || statsRes.data || null));
    } catch (e) {
      console.error('后台数据加载失败:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // ==================== 图书管理 ====================
  const handleAddBook = () => {
    setEditingBook(null);
    setBookModalOpen(true);
  };

  const handleEditBook = (book) => {
    setEditingBook(book);
    setBookModalOpen(true);
  };

  const handleDeleteBook = (bookId) => {
    message.success('图书已删除');
    setBooks(books.filter(b => b.id !== bookId));
  };

  const handleBookSubmit = (values) => {
    if (editingBook) {
      setBooks(books.map(b => b.id === editingBook.id ? { ...b, ...values } : b));
      message.success('图书信息已更新');
    } else {
      const newBook = {
        id: Date.now(),
        ...values,
        rating: 0,
        ratingCount: 0,
        borrowCount: 0,
        stock: values.stock || 10,
        createTime: new Date().toISOString().split('T')[0],
        cover: `https://picsum.photos/seed/book${Date.now()}/200/280`,
      };
      setBooks([newBook, ...books]);
      message.success('图书已添加');
    }
    setBookModalOpen(false);
  };

  // 图书表格列
  const bookColumns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    {
      title: '封面', dataIndex: 'cover', width: 60,
      render: (cover) => <img src={cover} style={{ width: 40, height: 56, borderRadius: 4, objectFit: 'cover' }}
        onError={e => { e.target.src = 'https://picsum.photos/seed/a/40/56'; }} />,
    },
    { title: '书名', dataIndex: 'title', ellipsis: true },
    { title: '作者', dataIndex: 'author', width: 100 },
    {
      title: '评分', dataIndex: 'rating', width: 80,
      render: v => <span style={{ color: '#faad14', fontWeight: 600 }}>{v}</span>,
    },
    { title: '库存', dataIndex: 'stock', width: 70 },
    { title: '借阅', dataIndex: 'borrowCount', width: 70 },
    {
      title: '操作', width: 150,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditBook(record)}>编辑</Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDeleteBook(record.id)}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 用户表格列
  const userColumns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username' },
    { title: '昵称', dataIndex: 'nickname' },
    { title: '角色', dataIndex: 'role', render: v => <Tag color={v === 'admin' ? 'red' : 'blue'}>{v}</Tag> },
    {
      title: '状态', dataIndex: 'status',
      render: v => <Badge status={v === 'active' ? 'success' : 'error'} text={v === 'active' ? '正常' : '禁用'} />,
    },
    { title: '注册时间', dataIndex: 'registerDate', width: 120 },
    {
      title: '操作', width: 100,
      render: (_, record) => (
        <Popconfirm title="确认禁用该用户？">
          <Button type="link" danger size="small" disabled={record.role === 'admin'}>禁用</Button>
        </Popconfirm>
      ),
    },
  ];

  // 借阅表格列
  const borrowColumns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '图书ID', dataIndex: 'bookId', width: 80 },
    { title: '用户ID', dataIndex: 'userId', width: 80 },
    { title: '借阅日期', dataIndex: 'borrowDate', width: 110 },
    { title: '到期日期', dataIndex: 'dueDate', width: 110 },
    { title: '归还日期', dataIndex: 'returnDate', width: 110, render: v => v || '-' },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: v => {
        const map = { borrowing: { color: 'blue', text: '借阅中' }, returned: { color: 'green', text: '已归还' }, overdue: { color: 'red', text: '已逾期' } };
        return <Tag color={map[v]?.color}>{map[v]?.text}</Tag>;
      },
    },
  ];

  // ==================== ECharts 配置 ====================
  const pieOption = stats ? {
    title: { text: '图书分类借阅占比', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, type: 'scroll' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: stats.categoryStats || [],
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
      label: { formatter: '{b}: {c}本' },
    }],
  } : null;

  const barOption = stats ? {
    title: { text: '月度借阅趋势', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: (stats.monthlyBorrows || []).map(m => m.month) },
    yAxis: { type: 'value', name: '借阅量' },
    series: [{
      data: (stats.monthlyBorrows || []).map(m => m.count),
      type: 'bar',
      itemStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' },
          ],
        },
        borderRadius: [6, 6, 0, 0],
      },
    }],
  } : null;

  const topBooksOption = stats ? {
    title: { text: '热门图书 TOP10', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: (stats.topBooks || []).map(b => b.name).reverse(),
      axisLabel: { fontSize: 11 },
    },
    series: [{
      data: (stats.topBooks || []).map(b => b.value).reverse(),
      type: 'bar',
      itemStyle: { color: '#52c41a', borderRadius: [0, 4, 4, 0] },
    }],
  } : null;

  const tabItems = [
    { key: 'dashboard', label: <><DashboardOutlined /> 数据看板</> },
    { key: 'books', label: <><BookOutlined /> 图书管理</> },
    { key: 'users', label: <><UserOutlined /> 用户管理</> },
    { key: 'borrows', label: <><ReadOutlined /> 借阅管理</> },
    { key: 'settings', label: <><SettingOutlined /> 推荐管理</> },
  ];

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>
        <SettingOutlined style={{ marginRight: 8 }} /> 管理员后台
      </h2>

      <Card style={{ borderRadius: 16 }}>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} size="large" />

        {/* ==================== 数据看板 ==================== */}
        {activeTab === 'dashboard' && stats && (
          <div>
            {/* 统计卡片 */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={12} sm={6}>
                <Card><Statistic title="图书总数" value={stats.totalBooks} prefix={<BookOutlined />} valueStyle={{ color: '#667eea' }} /></Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card><Statistic title="注册用户" value={stats.totalUsers} prefix={<UserOutlined />} valueStyle={{ color: '#52c41a' }} /></Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card><Statistic title="总借阅量" value={stats.totalBorrows} prefix={<ReadOutlined />} valueStyle={{ color: '#faad14' }} /></Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card>
                  <Statistic
                    title="当前借出/逾期"
                    value={stats.currentBorrowing}
                    suffix={`/ ${stats.overdueCount}`}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Card>
              </Col>
            </Row>

            {/* 图表 */}
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card><ReactECharts option={pieOption} style={{ height: 350 }} /></Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card><ReactECharts option={barOption} style={{ height: 350 }} /></Card>
              </Col>
            </Row>
            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
              <Col xs={24}>
                <Card><ReactECharts option={topBooksOption} style={{ height: 350 }} /></Card>
              </Col>
            </Row>
          </div>
        )}

        {/* ==================== 图书管理 ==================== */}
        {activeTab === 'books' && (
          <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#999' }}>共 {books.length} 本图书</span>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAddBook} style={{ borderRadius: 8 }}>
                新增图书
              </Button>
            </div>
            <Table
              dataSource={books}
              columns={bookColumns}
              rowKey="id"
              loading={loading}
              scroll={{ x: 800 }}
              size={isMobile ? 'small' : 'middle'}
              pagination={{ pageSize: 10, showTotal: t => `共 ${t} 本` }}
            />
          </div>
        )}

        {/* ==================== 用户管理 ==================== */}
        {activeTab === 'users' && (
          <Table
            dataSource={users}
            columns={userColumns}
            rowKey="id"
            loading={loading}
            scroll={{ x: 700 }}
            size={isMobile ? 'small' : 'middle'}
            pagination={{ pageSize: 10 }}
          />
        )}

        {/* ==================== 借阅管理 ==================== */}
        {activeTab === 'borrows' && (
          <Table
            dataSource={borrows}
            columns={borrowColumns}
            rowKey="id"
            loading={loading}
            scroll={{ x: 700 }}
            size={isMobile ? 'small' : 'middle'}
            pagination={{ pageSize: 10 }}
          />
        )}

        {/* ==================== 推荐管理 ==================== */}
        {activeTab === 'settings' && (
          <Card title="首页推荐设置">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="轮播图管理">
                <Button type="link">管理轮播图</Button>（模拟功能）
              </Descriptions.Item>
              <Descriptions.Item label="热门推荐">
                <Button type="link">手动设置热门推荐</Button>（模拟功能）
              </Descriptions.Item>
              <Descriptions.Item label="公告管理">
                <Button type="link">编辑公告</Button>（模拟功能）
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}
      </Card>

      {/* ==================== 图书编辑弹窗 ==================== */}
      <Modal
        title={editingBook ? '编辑图书' : '新增图书'}
        open={bookModalOpen}
        onCancel={() => setBookModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form
          layout="vertical"
          initialValues={editingBook || { stock: 10, pages: 300, publishYear: 2024 }}
          onFinish={handleBookSubmit}
        >
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="title" label="书名" rules={[{ required: true }]}>
                <Input placeholder="书名" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="categoryId" label="分类" rules={[{ required: true }]}>
                <Select options={[
                  { label: '文学小说', value: 1 }, { label: '科技编程', value: 2 },
                  { label: '历史人文', value: 3 }, { label: '经管商业', value: 4 },
                  { label: '少儿教育', value: 5 }, { label: '科幻奇幻', value: 6 },
                  { label: '艺术设计', value: 7 }, { label: '心理励志', value: 8 },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="author" label="作者" rules={[{ required: true }]}>
                <Input placeholder="作者" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="publisher" label="出版社" rules={[{ required: true }]}>
                <Input placeholder="出版社" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="price" label="价格" rules={[{ required: true }]}>
                <InputNumber min={0} max={999} style={{ width: '100%' }} prefix="¥" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="stock" label="库存">
                <InputNumber min={0} max={999} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="publishYear" label="出版年份">
                <InputNumber min={1900} max={2026} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="简介">
            <Input.TextArea rows={3} placeholder="图书简介" />
          </Form.Item>
          <Form.Item name="isbn" label="ISBN">
            <Input placeholder="ISBN编号" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block style={{ borderRadius: 8 }}>
            {editingBook ? '保存修改' : '添加图书'}
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
