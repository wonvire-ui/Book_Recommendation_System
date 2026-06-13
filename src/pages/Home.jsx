/**
 * 首页 - 用户进入默认页面
 * 包含：轮播横幅、分类导航、热门榜单、个性化推荐、最新上架、公告栏
 */
import { Carousel, Card, Row, Col, List, Tag, Skeleton, Empty, Button, Badge } from 'antd';
import {
  FireOutlined, StarOutlined, ClockCircleOutlined,
  RightOutlined, ArrowRightOutlined, ThunderboltOutlined,
  NotificationOutlined, AppstoreOutlined,
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BookCard from '../components/BookCard';
import { useAuth } from '../store/AuthContext';
import { addHistory } from '../utils/storage';

export default function Home() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [hotBooks, setHotBooks] = useState({ borrowTop: [], ratingTop: [], newBooks: [] });
  const [recommendations, setRecommendations] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 加载首页数据
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [bannersRes, cateRes, hotRes, recRes, annRes] = await Promise.all([
          axios.get('/api/banners'),
          axios.get('/api/categories'),
          axios.get('/api/books/hot'),
          isLoggedIn ? axios.get('/api/recommendations') : Promise.resolve(null),
          axios.get('/api/announcements'),
        ]);
        setBanners(bannersRes.data?.data || bannersRes.data || []);
        setCategories(cateRes.data?.data || cateRes.data || []);
        setHotBooks(hotRes.data?.data || hotRes.data || { borrowTop: [], ratingTop: [], newBooks: [] });
        if (recRes) setRecommendations(recRes.data?.data || recRes.data || null);
        setAnnouncements(annRes.data?.data || annRes.data || []);
      } catch (e) {
        console.error('首页数据加载失败:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isLoggedIn]);

  if (loading) {
    return <div style={{ padding: '40px 0' }}><Skeleton active paragraph={{ rows: 10 }} /></div>;
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* ==================== 1. 轮播横幅 ==================== */}
      <Card style={{ marginBottom: 24, borderRadius: 16, overflow: 'hidden', padding: 0 }} bodyStyle={{ padding: 0 }}>
        <Carousel autoplay autoplaySpeed={4000} effect="fade" style={{ borderRadius: 16 }}>
          {banners.map(banner => (
            <div key={banner.id}>
              <div
                onClick={() => navigate(banner.link)}
                style={{
                  height: isMobile ? 180 : 320,
                  background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%), url(${banner.image}) center/cover`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                <div style={{
                  position: 'absolute',
                  bottom: 30,
                  left: 30,
                  color: '#fff',
                  textShadow: '0 2px 8px rgba(0,0,0,0.3)',
                }}>
                  <h2 style={{ color: '#fff', fontSize: isMobile ? 20 : 32, margin: 0, fontWeight: 700 }}>
                    {banner.title}
                  </h2>
                </div>
              </div>
            </div>
          ))}
        </Carousel>
      </Card>

      {/* ==================== 2. 分类快捷导航 ==================== */}
      <Card
        title={<><AppstoreOutlined /> 图书分类</>}
        style={{ marginBottom: 24, borderRadius: 16 }}
        styles={{ body: { padding: '16px 20px' } }}
      >
        <Row gutter={[12, 12]}>
          {categories.map(cat => (
            <Col xs={12} sm={6} md={4} lg={3} key={cat.id}>
              <div
                onClick={() => navigate(`/books?categoryId=${cat.id}`)}
                style={{
                  textAlign: 'center',
                  padding: '16px 8px',
                  borderRadius: 12,
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                  transition: 'all 0.3s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(102,126,234,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>{cat.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{cat.name}</div>
                <div style={{ color: '#999', fontSize: 12 }}>{cat.count}本</div>
              </div>
            </Col>
          ))}
        </Row>
      </Card>

      {/* ==================== 3. 热门图书榜单 ==================== */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        {/* 借阅量TOP */}
        <Col xs={24} md={8}>
          <Card
            title={<><FireOutlined style={{ color: '#ff4d4f' }} /> 借阅排行 TOP10</>}
            style={{ borderRadius: 16, height: '100%' }}
            styles={{ body: { padding: '8px 16px' } }}
          >
            <List
              dataSource={hotBooks.borrowTop.slice(0, 10)}
              renderItem={(item, index) => (
                <List.Item
                  style={{ cursor: 'pointer', padding: '10px 0' }}
                  onClick={() => { addHistory(item); navigate(`/books/${item.id}`); }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                    <span style={{
                      width: 24, height: 24, borderRadius: '50%',
                      background: index < 3 ? 'linear-gradient(135deg, #ff4d4f, #ff7875)' : '#f0f0f0',
                      color: index < 3 ? '#fff' : '#666',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, flexShrink: 0,
                    }}>
                      {index + 1}
                    </span>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 14 }}>
                      {item.title}
                    </span>
                    <Tag color="red" style={{ flexShrink: 0 }}>{item.borrowCount}次</Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 评分TOP */}
        <Col xs={24} md={8}>
          <Card
            title={<><StarOutlined style={{ color: '#faad14' }} /> 高分推荐 TOP10</>}
            style={{ borderRadius: 16, height: '100%' }}
            styles={{ body: { padding: '8px 16px' } }}
          >
            <List
              dataSource={hotBooks.ratingTop.slice(0, 10)}
              renderItem={(item, index) => (
                <List.Item
                  style={{ cursor: 'pointer', padding: '10px 0' }}
                  onClick={() => { addHistory(item); navigate(`/books/${item.id}`); }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                    <span style={{
                      width: 24, height: 24, borderRadius: '50%',
                      background: index < 3 ? 'linear-gradient(135deg, #faad14, #ffd666)' : '#f0f0f0',
                      color: index < 3 ? '#fff' : '#666',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, flexShrink: 0,
                    }}>
                      {index + 1}
                    </span>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 14 }}>
                      {item.title}
                    </span>
                    <Tag color="gold" style={{ flexShrink: 0 }}>{item.rating}分</Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 最新上架 */}
        <Col xs={24} md={8}>
          <Card
            title={<><ClockCircleOutlined style={{ color: '#52c41a' }} /> 最新上架</>}
            style={{ borderRadius: 16, height: '100%' }}
            styles={{ body: { padding: '8px 16px' } }}
          >
            <List
              dataSource={hotBooks.newBooks.slice(0, 10)}
              renderItem={(item) => (
                <List.Item
                  style={{ cursor: 'pointer', padding: '10px 0' }}
                  onClick={() => { addHistory(item); navigate(`/books/${item.id}`); }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                    <img src={item.cover} alt="" style={{ width: 36, height: 50, borderRadius: 4, objectFit: 'cover', flexShrink: 0 }}
                      onError={e => { e.target.src = 'https://picsum.photos/seed/nb/36/50'; }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 12, color: '#999' }}>{item.author}</div>
                    </div>
                    <Tag color="green" style={{ flexShrink: 0 }}>NEW</Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* ==================== 4. 个性化推荐卡片 ==================== */}
      {recommendations && (
        <Card
          title={<><ThunderboltOutlined style={{ color: '#722ed1' }} /> 猜你喜欢</>}
          extra={<Button type="link" onClick={() => navigate('/recommend')}>查看更多 <ArrowRightOutlined /></Button>}
          style={{ marginBottom: 24, borderRadius: 16, background: 'linear-gradient(135deg, #faf5ff 0%, #fff7e6 100%)' }}
        >
          <Row gutter={[16, 16]}>
            {(recommendations.hotRecommend || recommendations.behaviorBased || []).slice(0, 6).map(book => (
              <Col xs={12} sm={8} md={4} key={book.id}>
                <BookCard book={book} mode="grid" />
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* ==================== 5. 最新上架图书展示 ==================== */}
      <Card
        title={<><ClockCircleOutlined style={{ color: '#1890ff' }} /> 最新上架图书</>}
        extra={<Button type="link" onClick={() => navigate('/books?sort=newest')}>查看全部 <ArrowRightOutlined /></Button>}
        style={{ marginBottom: 24, borderRadius: 16 }}
      >
        <Row gutter={[16, 16]}>
          {hotBooks.newBooks.slice(0, 6).map(book => (
            <Col xs={12} sm={8} md={4} key={book.id}>
              <BookCard book={book} mode="grid" />
            </Col>
          ))}
        </Row>
      </Card>

      {/* ==================== 6. 公告栏 ==================== */}
      <Card
        title={<><NotificationOutlined style={{ color: '#13c2c2' }} /> 最新公告</>}
        style={{ marginBottom: 24, borderRadius: 16 }}
        styles={{ body: { padding: '8px 20px' } }}
      >
        <List
          dataSource={announcements}
          renderItem={item => (
            <List.Item style={{ padding: '12px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                <Badge status={item.type === 'notice' ? 'processing' : item.type === 'event' ? 'warning' : 'default'} />
                <span style={{ flex: 1, fontSize: 14 }}>{item.title}</span>
                <span style={{ color: '#999', fontSize: 12 }}>{item.date}</span>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
}
