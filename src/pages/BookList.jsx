/**
 * 图书浏览页面 - 核心页面
 * 支持：网格/列表切换、分类筛选、价格/评分筛选、排序、分页、搜索
 */
import { Card, Row, Col, Select, Slider, InputNumber, Radio, Button, Pagination, Empty, Spin, Space, Tag, Segmented, Drawer } from 'antd';
import {
  AppstoreOutlined, UnorderedListOutlined, FilterOutlined,
  SortAscendingOutlined, CloseOutlined,
} from '@ant-design/icons';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import BookCard from '../components/BookCard';

const { Option } = Select;

export default function BookList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // 查询参数
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [viewMode, setViewMode] = useState('grid'); // grid | list
  const [sortBy, setSortBy] = useState('newest');
  const [categoryId, setCategoryId] = useState(null);
  const [minRating, setMinRating] = useState(0);
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [keyword, setKeyword] = useState('');

  // 从URL读取初始参数
  useEffect(() => {
    setKeyword(searchParams.get('keyword') || '');
    setCategoryId(searchParams.get('categoryId') ? parseInt(searchParams.get('categoryId')) : null);
    setSortBy(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  // 加载分类
  useEffect(() => {
    axios.get('/api/categories').then(res => {
      setCategories(res.data?.data || res.data || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 加载图书列表
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, pageSize, sort: sortBy };
      if (categoryId) params.categoryId = categoryId;
      if (keyword) params.keyword = keyword;
      if (minRating > 0) params.minRating = minRating;

      const res = await axios.get('/api/books', { params });
      const data = res.data?.data || res.data || {};
      setBooks(data.list || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error('图书列表加载失败:', e);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, categoryId, keyword, minRating]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // 重置筛选
  const resetFilters = () => {
    setCategoryId(null);
    setMinRating(0);
    setPriceRange([0, 100]);
    setSortBy('newest');
    setSearchParams({});
    setPage(1);
  };

  // 筛选面板（桌面端侧边栏 / 移动端抽屉）
  const FilterPanel = () => (
    <div style={{ padding: isMobile ? 0 : '0 8px' }}>
      {/* 排序 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 14 }}>
          <SortAscendingOutlined /> 排序方式
        </div>
        <Segmented
          block
          value={sortBy}
          onChange={val => { setSortBy(val); setPage(1); }}
          options={[
            { label: '最新', value: 'newest' },
            { label: '高分', value: 'rating' },
            { label: '热门', value: 'borrowCount' },
          ]}
        />
      </div>

      {/* 分类筛选 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 14 }}>
          <FilterOutlined /> 图书分类
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <Tag
            color={!categoryId ? 'purple' : 'default'}
            style={{ cursor: 'pointer', margin: 0 }}
            onClick={() => { setCategoryId(null); setPage(1); }}
          >
            全部
          </Tag>
          {categories.map(cat => (
            <Tag
              key={cat.id}
              color={categoryId === cat.id ? 'purple' : 'default'}
              style={{ cursor: 'pointer', margin: 0 }}
              onClick={() => { setCategoryId(cat.id); setPage(1); }}
            >
              {cat.icon} {cat.name}
            </Tag>
          ))}
        </div>
      </div>

      {/* 评分筛选 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 14 }}>最低评分</div>
        <Radio.Group value={minRating} onChange={e => { setMinRating(e.target.value); setPage(1); }}>
          <Radio.Button value={0}>全部</Radio.Button>
          <Radio.Button value={3}>≥3分</Radio.Button>
          <Radio.Button value={4}>≥4分</Radio.Button>
          <Radio.Button value={4.5}>≥4.5分</Radio.Button>
        </Radio.Group>
      </div>

      {/* 重置 */}
      <Button block onClick={resetFilters} icon={<CloseOutlined />}>重置筛选</Button>
    </div>
  );

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* 页面标题 + 视图切换 */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 20, flexWrap: 'wrap', gap: 12,
      }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>
          📚 {keyword ? `搜索"${keyword}"的结果` : categoryId ? categories.find(c => c.id === categoryId)?.name + '类图书' : '全部图书'}
          <span style={{ fontSize: 14, color: '#999', fontWeight: 400, marginLeft: 12 }}>共 {total} 本</span>
        </h2>
        <Space>
          {/* 移动端筛选按钮 */}
          {isMobile && (
            <Button icon={<FilterOutlined />} onClick={() => setFilterDrawerOpen(true)}>筛选</Button>
          )}
          <Segmented
            value={viewMode}
            onChange={setViewMode}
            options={[
              { label: '网格', value: 'grid', icon: <AppstoreOutlined /> },
              { label: '列表', value: 'list', icon: <UnorderedListOutlined /> },
            ]}
          />
        </Space>
      </div>

      <Row gutter={[24, 24]}>
        {/* 桌面端左侧筛选栏 */}
        {!isMobile && (
          <Col xs={0} md={6} lg={5}>
            <Card style={{ borderRadius: 16, position: 'sticky', top: 80 }}>
              <FilterPanel />
            </Card>
          </Col>
        )}

        {/* 图书列表 */}
        <Col xs={24} md={isMobile ? 24 : 18} lg={isMobile ? 24 : 19}>
          <Spin spinning={loading}>
            {books.length === 0 && !loading ? (
              <Empty description="暂无图书" style={{ padding: 60 }}>
                <Button type="primary" onClick={resetFilters}>重置筛选条件</Button>
              </Empty>
            ) : viewMode === 'grid' ? (
              <Row gutter={[16, 16]}>
                {books.map(book => (
                  <Col xs={12} sm={8} md={8} lg={6} key={book.id}>
                    <BookCard book={book} mode="grid" />
                  </Col>
                ))}
              </Row>
            ) : (
              <div>
                {books.map(book => (
                  <BookCard key={book.id} book={book} mode="list" />
                ))}
              </div>
            )}

            {/* 分页器 */}
            {total > pageSize && (
              <div style={{ textAlign: 'center', marginTop: 32 }}>
                <Pagination
                  current={page}
                  total={total}
                  pageSize={pageSize}
                  onChange={p => { setPage(p); window.scrollTo(0, 0); }}
                  showTotal={t => `共 ${t} 本图书`}
                  showSizeChanger={false}
                  size={isMobile ? 'small' : 'default'}
                />
              </div>
            )}
          </Spin>
        </Col>
      </Row>

      {/* 移动端筛选抽屉 */}
      <Drawer
        title="筛选条件"
        placement="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        width={280}
      >
        <FilterPanel />
      </Drawer>
    </div>
  );
}
