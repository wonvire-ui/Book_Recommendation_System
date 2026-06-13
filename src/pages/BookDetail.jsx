/**
 * 图书详情页
 * 完整封面、作者简介、内容简介、目录、评分、借阅状态、评论
 * 操作：收藏、加入书单、借阅、写评论
 * 相似推荐
 */
import {
  Card, Row, Col, Rate, Tag, Button, Descriptions, Divider,
  List, Avatar, Input, message, Skeleton, Empty, Modal, Select, Space,
  Progress,
} from 'antd';
import {
  HeartOutlined, HeartFilled, BookOutlined, StarFilled,
  UserOutlined, ClockCircleOutlined, PlusOutlined, ShareAltOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import BookCard from '../components/BookCard';
import { useAuth } from '../store/AuthContext';
import {
  addFavorite, removeFavorite, isFavorite,
  addBorrow, addHistory, getBooklists, addBookToBooklist, addBooklist,
} from '../utils/storage';

const { TextArea } = Input;

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [book, setBook] = useState(null);
  const [comments, setComments] = useState([]);
  const [fav, setFav] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [booklistModalOpen, setBooklistModalOpen] = useState(false);
  const [newBooklistName, setNewBooklistName] = useState('');
  const [selectedListId, setSelectedListId] = useState(null);
  const [booklists, setBooklists] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 加载图书详情
  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/books/${id}`);
        const data = res.data?.data || res.data;
        setBook(data);
        setComments(data.comments || []);
        setFav(isFavorite(parseInt(id)));
        // 添加到浏览历史
        if (data) addHistory(data);
      } catch (e) {
        console.error('加载图书详情失败:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
    window.scrollTo(0, 0);
  }, [id]);

  // 切换收藏
  const toggleFav = () => {
    if (!isLoggedIn) { message.warning('请先登录'); navigate('/login'); return; }
    if (fav) {
      removeFavorite(book.id);
      message.success('已取消收藏');
    } else {
      addFavorite(book);
      message.success('已加入收藏');
    }
    setFav(!fav);
  };

  // 借阅
  const handleBorrow = () => {
    if (!isLoggedIn) { message.warning('请先登录'); navigate('/login'); return; }
    if (book.stock <= 0) { message.warning('该书已全部借出'); return; }
    addBorrow(book);
    message.success(`已成功借阅《${book.title}》，请在30天内归还`);
  };

  // 提交评论
  const handleComment = async () => {
    if (!isLoggedIn) { message.warning('请先登录'); navigate('/login'); return; }
    if (!commentText.trim()) { message.warning('请输入评论内容'); return; }
    setSubmitting(true);
    try {
      await axios.post('/api/comments', {
        bookId: parseInt(id),
        content: commentText,
        rating: commentRating,
      });
      // 本地添加评论
      const newComment = {
        id: Date.now(),
        bookId: parseInt(id),
        userName: user?.nickname || user?.username,
        avatar: user?.avatar,
        rating: commentRating,
        content: commentText,
        createTime: new Date().toISOString().split('T')[0],
        likes: 0,
      };
      setComments([newComment, ...comments]);
      setCommentText('');
      setCommentRating(5);
      message.success('评论发布成功！');
    } catch {
      message.error('评论失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 加入书单
  const handleAddToBooklist = () => {
    if (!isLoggedIn) { message.warning('请先登录'); navigate('/login'); return; }
    setBooklists(getBooklists());
    setBooklistModalOpen(true);
  };

  const confirmAddToBooklist = () => {
    if (newBooklistName.trim()) {
      const lists = addBooklist(newBooklistName.trim());
      const newList = lists[lists.length - 1];
      addBookToBooklist(newList.id, book);
      message.success(`已加入书单「${newBooklistName}」`);
    } else if (selectedListId) {
      addBookToBooklist(selectedListId, book);
      message.success('已加入书单');
    } else {
      message.warning('请选择书单或创建新书单');
      return;
    }
    setBooklistModalOpen(false);
    setNewBooklistName('');
    setSelectedListId(null);
  };

  if (loading) return <div style={{ maxWidth: 1200, margin: '0 auto' }}><Skeleton active paragraph={{ rows: 15 }} /></div>;
  if (!book) return <Empty description="图书不存在" style={{ padding: 100 }} />;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* ==================== 图书基本信息 ==================== */}
      <Card style={{ borderRadius: 16, marginBottom: 24 }}>
        <Row gutter={[32, 24]}>
          {/* 封面 */}
          <Col xs={24} sm={8} md={6} style={{ textAlign: 'center' }}>
            <img
              src={book.cover}
              alt={book.title}
              style={{
                width: '100%', maxWidth: 220, borderRadius: 12,
                boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
              }}
              onError={e => { e.target.src = 'https://picsum.photos/seed/detail/220/310'; }}
            />
          </Col>

          {/* 信息 */}
          <Col xs={24} sm={16} md={18}>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{book.title}</h1>
            <p style={{ color: '#666', fontSize: 15, marginBottom: 12 }}>
              {book.author} 著 / {book.publisher} / {book.publishYear}年
            </p>

            {/* 评分 */}
            <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Rate disabled value={book.rating} allowHalf style={{ fontSize: 18 }} />
              <span style={{ fontSize: 22, color: '#faad14', fontWeight: 700 }}>{book.rating}</span>
              <span style={{ color: '#999' }}>({book.ratingCount}人评价)</span>
            </div>

            {/* 标签 */}
            <div style={{ marginBottom: 16 }}>
              {book.tags?.map(tag => <Tag key={tag} color="blue" style={{ fontSize: 13 }}>{tag}</Tag>)}
            </div>

            {/* 库存状态 */}
            <div style={{ marginBottom: 20 }}>
              <Tag color={book.stock > 0 ? 'success' : 'error'} style={{ fontSize: 14, padding: '4px 12px' }}>
                {book.stock > 0 ? `可借 (剩余${book.stock}本)` : '已借完'}
              </Tag>
              <span style={{ marginLeft: 12, color: '#999', fontSize: 13 }}>
                借阅次数：{book.borrowCount} | ISBN：{book.isbn} | {book.pages}页
              </span>
            </div>

            {/* 价格 */}
            <div style={{ fontSize: 32, color: '#e74c3c', fontWeight: 700, marginBottom: 24 }}>
              ¥{book.price}
            </div>

            {/* 操作按钮 */}
            <Space size="middle" wrap>
              <Button
                type="primary"
                size="large"
                icon={<BookOutlined />}
                onClick={handleBorrow}
                disabled={book.stock <= 0}
                style={{ borderRadius: 8, height: 44 }}
              >
                立即借阅
              </Button>
              <Button
                size="large"
                icon={fav ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
                onClick={toggleFav}
                style={{ borderRadius: 8, height: 44 }}
              >
                {fav ? '已收藏' : '收藏'}
              </Button>
              <Button
                size="large"
                icon={<PlusOutlined />}
                onClick={handleAddToBooklist}
                style={{ borderRadius: 8, height: 44 }}
              >
                加入书单
              </Button>
              <Button size="large" icon={<ShareAltOutlined />} style={{ borderRadius: 8, height: 44 }}>
                分享
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* ==================== 内容详情 ==================== */}
      <Row gutter={[24, 24]}>
        <Col xs={24} md={16}>
          {/* 内容简介 */}
          <Card title="📖 内容简介" style={{ borderRadius: 16, marginBottom: 24 }}>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: '#333' }}>{book.description}</p>
          </Card>

          {/* 读者评价 */}
          <Card
            title={`💬 读者评价 (${comments.length})`}
            style={{ borderRadius: 16, marginBottom: 24 }}
          >
            {/* 发表评论 */}
            {isLoggedIn && (
              <div style={{ marginBottom: 24, padding: 16, background: '#f9f9f9', borderRadius: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <Avatar icon={<UserOutlined />} />
                  <span style={{ fontWeight: 600 }}>{user?.nickname || user?.username}</span>
                  <Rate value={commentRating} onChange={setCommentRating} />
                </div>
                <TextArea
                  rows={3}
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="写下你对这本书的评价..."
                  maxLength={500}
                  showCount
                />
                <Button
                  type="primary"
                  onClick={handleComment}
                  loading={submitting}
                  style={{ marginTop: 12, borderRadius: 8 }}
                >
                  发布评论
                </Button>
              </div>
            )}

            {/* 评论列表 */}
            <List
              dataSource={comments}
              locale={{ emptyText: '暂无评论，快来第一个评价吧！' }}
              renderItem={item => (
                <List.Item style={{ padding: '16px 0' }}>
                  <List.Item.Meta
                    avatar={<Avatar src={item.avatar} icon={<UserOutlined />} />}
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 600 }}>{item.userName}</span>
                        <Rate disabled value={item.rating} style={{ fontSize: 12 }} />
                      </div>
                    }
                    description={
                      <div>
                        <p style={{ margin: '8px 0', fontSize: 14, lineHeight: 1.6 }}>{item.content}</p>
                        <span style={{ color: '#999', fontSize: 12 }}>
                          <ClockCircleOutlined /> {item.createTime} · {item.likes} 赞
                        </span>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* ==================== 右侧：相似推荐 ==================== */}
        <Col xs={24} md={8}>
          <Card
            title="📚 相似推荐"
            style={{ borderRadius: 16, position: 'sticky', top: 80, marginBottom: 24 }}
          >
            {book.similarBooks?.length > 0 ? (
              book.similarBooks.slice(0, 5).map(similar => (
                <div
                  key={similar.id}
                  style={{
                    display: 'flex', gap: 12, padding: '10px 0',
                    cursor: 'pointer', borderBottom: '1px solid #f0f0f0',
                  }}
                  onClick={() => navigate(`/books/${similar.id}`)}
                >
                  <img
                    src={similar.cover}
                    alt={similar.title}
                    style={{ width: 50, height: 70, borderRadius: 6, objectFit: 'cover' }}
                    onError={e => { e.target.src = 'https://picsum.photos/seed/s/50/70'; }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {similar.title}
                    </div>
                    <div style={{ fontSize: 12, color: '#999' }}>{similar.author}</div>
                    <Rate disabled value={similar.rating} allowHalf style={{ fontSize: 11 }} />
                  </div>
                </div>
              ))
            ) : (
              <Empty description="暂无相似推荐" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
      </Row>

      {/* ==================== 加入书单弹窗 ==================== */}
      <Modal
        title="加入书单"
        open={booklistModalOpen}
        onOk={confirmAddToBooklist}
        onCancel={() => { setBooklistModalOpen(false); setNewBooklistName(''); }}
      >
        {booklists.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 8, fontWeight: 500 }}>选择已有书单：</div>
            <Select
              style={{ width: '100%' }}
              placeholder="选择书单"
              value={selectedListId}
              onChange={setSelectedListId}
              options={booklists.map(l => ({ label: `${l.name} (${l.books.length}本)`, value: l.id }))}
            />
          </div>
        )}
        <div>
          <div style={{ marginBottom: 8, fontWeight: 500 }}>或创建新书单：</div>
          <Input
            placeholder="输入新书单名称"
            value={newBooklistName}
            onChange={e => setNewBooklistName(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
