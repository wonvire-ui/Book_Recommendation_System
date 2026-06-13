/**
 * 个性化推荐页面 - 项目亮点
 * 展示多种推荐维度的图书
 * 支持刷新换一批
 */
import { Card, Row, Col, Tabs, Button, Empty, Skeleton, Tag, Segmented } from 'antd';
import { ReloadOutlined, ThunderboltOutlined, FireOutlined, UserOutlined, AppstoreOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BookCard from '../components/BookCard';
import { useAuth } from '../store/AuthContext';

export default function Recommend() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState(null);
  const [activeTab, setActiveTab] = useState('hot');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 加载推荐数据
  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      if (isLoggedIn) {
        const res = await axios.get('/api/recommendations');
        setRecommendations(res.data?.data || res.data);
      } else {
        // 未登录时只加载热门
        const res = await axios.get('/api/books/hot');
        const hot = res.data?.data || res.data;
        setRecommendations({ hotRecommend: hot.borrowTop || [] });
      }
    } catch (e) {
      console.error('推荐数据加载失败:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [isLoggedIn]);

  // 刷新推荐
  const refreshRecommendations = () => {
    fetchRecommendations();
  };

  // 推荐类型Tab
  const tabItems = [
    {
      key: 'hot',
      label: <><FireOutlined /> 热门推荐</>,
      children: null,
    },
    ...(isLoggedIn ? [
      {
        key: 'collaborative',
        label: <><UserOutlined /> 相似用户在看</>,
        children: null,
      },
      {
        key: 'behavior',
        label: <><ThunderboltOutlined /> 根据你的偏好</>,
        children: null,
      },
      {
        key: 'category',
        label: <><AppstoreOutlined /> 分类推荐</>,
        children: null,
      },
    ] : []),
  ];

  // 获取当前Tab对应的图书列表
  const getCurrentBooks = () => {
    if (!recommendations) return [];
    switch (activeTab) {
      case 'hot': return recommendations.hotRecommend || [];
      case 'collaborative': return recommendations.collaborative || [];
      case 'behavior': return recommendations.behaviorBased || [];
      case 'category': return recommendations.categoryBased || [];
      default: return [];
    }
  };

  const currentBooks = getCurrentBooks();

  if (loading) return <div style={{ maxWidth: 1200, margin: '0 auto' }}><Skeleton active paragraph={{ rows: 10 }} /></div>;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* 页面标题 */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 24, flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>
            <ThunderboltOutlined style={{ color: '#722ed1', marginRight: 8 }} />
            为你推荐
          </h2>
          <p style={{ color: '#999', margin: '4px 0 0', fontSize: 14 }}>
            {isLoggedIn ? '根据你的阅读偏好智能推荐' : '登录后可获取个性化推荐'}
          </p>
        </div>
        <Button icon={<ReloadOutlined />} onClick={refreshRecommendations} loading={loading} style={{ borderRadius: 8 }}>
          换一批
        </Button>
      </div>

      {/* 推荐分类Tab */}
      <Card style={{ borderRadius: 16, marginBottom: 24 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
          tabBarExtraContent={
            <span style={{ color: '#999', fontSize: 13 }}>共 {currentBooks.length} 本推荐</span>
          }
        />

        {/* 推荐图书网格 */}
        {currentBooks.length > 0 ? (
          <Row gutter={[16, 16]}>
            {currentBooks.map(book => (
              <Col xs={12} sm={8} md={6} lg={4} key={book.id}>
                <BookCard book={book} mode="grid" />
              </Col>
            ))}
          </Row>
        ) : (
          <Empty description="暂无推荐数据，试试其他分类" style={{ padding: 40 }} />
        )}
      </Card>

      {/* 推荐说明 */}
      <Card style={{ borderRadius: 16, background: 'linear-gradient(135deg, #f0f5ff 0%, #f6ffed 100%)' }}>
        <h3 style={{ marginTop: 0 }}>📊 推荐算法说明</h3>
        <Row gutter={[24, 16]}>
          <Col xs={24} md={6}>
            <Tag color="red" style={{ fontSize: 14, padding: '4px 12px', marginBottom: 8 }}>热门推荐</Tag>
            <p style={{ color: '#666', fontSize: 13 }}>全站借阅量最高的图书，反映大众阅读偏好</p>
          </Col>
          <Col xs={24} md={6}>
            <Tag color="blue" style={{ fontSize: 14, padding: '4px 12px', marginBottom: 8 }}>协同过滤</Tag>
            <p style={{ color: '#666', fontSize: 13 }}>「看过这本书的人还在看」基于用户借阅行为相似度</p>
          </Col>
          <Col xs={24} md={6}>
            <Tag color="purple" style={{ fontSize: 14, padding: '4px 12px', marginBottom: 8 }}>行为推荐</Tag>
            <p style={{ color: '#666', fontSize: 13 }}>基于你的收藏、浏览、借阅历史分析阅读偏好</p>
          </Col>
          <Col xs={24} md={6}>
            <Tag color="green" style={{ fontSize: 14, padding: '4px 12px', marginBottom: 8 }}>分类偏好</Tag>
            <p style={{ color: '#666', fontSize: 13 }}>分析你最常阅读的图书分类，优先推荐同类书籍</p>
          </Col>
        </Row>
      </Card>
    </div>
  );
}
