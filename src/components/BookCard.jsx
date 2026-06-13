/**
 * 图书卡片组件 - 通用复用组件
 * 用于首页、图书列表、推荐等页面展示图书信息
 * 支持两种展示模式：网格卡片(grid) / 简洁列表(list)
 */
import { Card, Rate, Tag, Button, Tooltip, message } from 'antd';
import { HeartOutlined, HeartFilled, BookOutlined, EyeOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { addFavorite, removeFavorite, isFavorite, addHistory, addBorrow } from '../utils/storage';

export default function BookCard({ book, mode = 'grid', onFavoriteChange }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [fav, setFav] = useState(false);

  // 检查是否已收藏
  useEffect(() => {
    setFav(isFavorite(book.id));
  }, [book.id]);

  // 切换收藏状态
  const toggleFavorite = (e) => {
    e.stopPropagation(); // 阻止冒泡，防止触发卡片点击
    if (!isLoggedIn) {
      message.warning('请先登录后再收藏');
      navigate('/login');
      return;
    }
    if (fav) {
      removeFavorite(book.id);
      message.success('已取消收藏');
    } else {
      addFavorite(book);
      message.success('已加入收藏');
    }
    setFav(!fav);
    onFavoriteChange?.();
  };

  // 点击进入详情
  const goToDetail = () => {
    addHistory(book);
    navigate(`/books/${book.id}`);
  };

  // 借阅操作
  const handleBorrow = (e) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      message.warning('请先登录后再借阅');
      navigate('/login');
      return;
    }
    if (book.stock <= 0) {
      message.warning('该书已全部借出');
      return;
    }
    addBorrow(book);
    message.success(`已成功借阅《${book.title}》`);
  };

  // ==================== 列表模式 ====================
  if (mode === 'list') {
    return (
      <div
        className="book-list-item"
        onClick={goToDetail}
        style={{
          display: 'flex',
          gap: 20,
          padding: '16px 20px',
          background: '#fff',
          borderRadius: 12,
          cursor: 'pointer',
          transition: 'all 0.3s',
          marginBottom: 12,
          border: '1px solid #f0f0f0',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = 'none';
          e.currentTarget.style.transform = 'none';
        }}
      >
        <img
          src={book.cover}
          alt={book.title}
          style={{ width: 100, height: 140, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
          onError={(e) => { e.target.src = 'https://picsum.photos/seed/placeholder/100/140'; }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 600 }}>{book.title}</h3>
          <p style={{ margin: '0 0 6px', color: '#666', fontSize: 14 }}>{book.author} 著 / {book.publisher}</p>
          <div style={{ marginBottom: 8 }}>
            <Rate disabled value={book.rating} allowHalf style={{ fontSize: 14 }} />
            <span style={{ color: '#999', fontSize: 13, marginLeft: 8 }}>{book.rating}分 ({book.ratingCount}评)</span>
          </div>
          <p style={{ color: '#888', fontSize: 13, margin: '0 0 10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {book.description}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {book.tags?.map(tag => <Tag key={tag} color="blue">{tag}</Tag>)}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ fontSize: 20, color: '#e74c3c', fontWeight: 700 }}>¥{book.price}</span>
          <span style={{ color: book.stock > 0 ? '#52c41a' : '#999', fontSize: 13 }}>
            {book.stock > 0 ? `库存 ${book.stock} 本` : '已借完'}
          </span>
          <Button type="primary" size="small" onClick={handleBorrow} disabled={book.stock <= 0}>
            <BookOutlined /> 借阅
          </Button>
        </div>
      </div>
    );
  }

  // ==================== 网格卡片模式 ====================
  return (
    <Card
      hoverable
      onClick={goToDetail}
      style={{
        borderRadius: 12,
        overflow: 'hidden',
        height: '100%',
        transition: 'all 0.3s',
      }}
      styles={{ body: { padding: '12px 14px' } }}
      cover={
        <div style={{ position: 'relative', height: 220, overflow: 'hidden', background: '#f5f5f5' }}>
          <img
            alt={book.title}
            src={book.cover}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => { e.target.src = 'https://picsum.photos/seed/placeholder/200/280'; }}
          />
          {/* 右上角收藏按钮 */}
          <Tooltip title={fav ? '取消收藏' : '加入收藏'}>
            <Button
              shape="circle"
              icon={fav ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
              size="small"
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: 'rgba(255,255,255,0.9)',
                border: 'none',
              }}
              onClick={toggleFavorite}
            />
          </Tooltip>
          {/* 库存标签 */}
          <Tag
            color={book.stock > 0 ? 'green' : 'red'}
            style={{ position: 'absolute', bottom: 8, left: 8 }}
          >
            {book.stock > 0 ? `库存${book.stock}` : '已借完'}
          </Tag>
        </div>
      }
    >
      {/* 书名 */}
      <h3
        style={{
          margin: '0 0 6px',
          fontSize: 15,
          fontWeight: 600,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {book.title}
      </h3>

      {/* 作者 */}
      <p style={{ margin: '0 0 6px', color: '#888', fontSize: 13 }}>
        {book.author}
      </p>

      {/* 评分 */}
      <div style={{ marginBottom: 6, display: 'flex', alignItems: 'center' }}>
        <Rate disabled value={book.rating} allowHalf style={{ fontSize: 13 }} />
        <span style={{ color: '#f5a623', fontSize: 13, marginLeft: 6, fontWeight: 600 }}>
          {book.rating}
        </span>
      </div>

      {/* 标签 */}
      <div style={{ marginBottom: 8 }}>
        {book.tags?.slice(0, 2).map(tag => (
          <Tag key={tag} color="blue" style={{ fontSize: 11, marginBottom: 4 }}>{tag}</Tag>
        ))}
      </div>

      {/* 底部：价格和操作 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#e74c3c', fontWeight: 700, fontSize: 16 }}>¥{book.price}</span>
        <span style={{ color: '#999', fontSize: 12 }}>
          <EyeOutlined /> {book.borrowCount}次借阅
        </span>
      </div>
    </Card>
  );
}
