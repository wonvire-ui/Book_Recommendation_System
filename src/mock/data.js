/**
 * Mock数据 - 模拟后端返回的图书、用户、借阅等数据
 * 使用 Mock.js 生成随机但合理的数据
 */
import Mock from 'mockjs';

// ==================== 图书分类 ====================
const categories = [
  { id: 1, name: '文学小说', icon: '📚', count: 1245 },
  { id: 2, name: '科技编程', icon: '💻', count: 856 },
  { id: 3, name: '历史人文', icon: '🏛️', count: 632 },
  { id: 4, name: '经管商业', icon: '📊', count: 489 },
  { id: 5, name: '少儿教育', icon: '🧒', count: 723 },
  { id: 6, name: '科幻奇幻', icon: '🚀', count: 341 },
  { id: 7, name: '艺术设计', icon: '🎨', count: 278 },
  { id: 8, name: '心理励志', icon: '💡', count: 415 },
];

// ==================== 图书数据 ====================
// 使用 Mock.js 生成40本图书
const booksData = Mock.mock({
  'list|40': [
    {
      'id|+1': 1,
      title: '@ctitle(4, 12)',
      author: '@cname',
      'cover|1': [
        'https://picsum.photos/seed/book1/200/280',
        'https://picsum.photos/seed/book2/200/280',
        'https://picsum.photos/seed/book3/200/280',
        'https://picsum.photos/seed/book4/200/280',
        'https://picsum.photos/seed/book5/200/280',
        'https://picsum.photos/seed/book6/200/280',
        'https://picsum.photos/seed/book7/200/280',
        'https://picsum.photos/seed/book8/200/280',
        'https://picsum.photos/seed/book9/200/280',
        'https://picsum.photos/seed/book10/200/280',
      ],
      publisher: '@pick(["人民文学出版社", "机械工业出版社", "中信出版社", "清华大学出版社", "电子工业出版社", "商务印书馆", "上海译文出版社", "北京大学出版社"])',
      'categoryId|1': [1, 2, 3, 4, 5, 6, 7, 8],
      'rating|1-5.0-1': 1,
      ratingCount: '@integer(50, 2000)',
      'price|10-99.0-2': 1,
      description: '@cparagraph(1, 3)',
      isbn: '@string("number", 13)',
      'publishYear|2018-2025': 1,
      'pages|100-800': 1,
      'stock|0-20': 1,
      'borrowCount|10-500': 1,
      'status|1': ['available', 'borrowed', 'reserved'],
      tags: '@shuffle(["畅销", "新书", "推荐", "经典", "获奖"], 1, 3)',
      createTime: '@date("yyyy-MM-dd")',
    },
  ],
});

// 为图书补充更真实的标题和封面
const realBookTitles = {
  1: { title: '三体', author: '刘慈欣', cover: 'https://picsum.photos/seed/santi/200/280', categoryId: 6, rating: 4.9, borrowCount: 486 },
  2: { title: '活着', author: '余华', cover: 'https://picsum.photos/seed/huozhe/200/280', categoryId: 1, rating: 4.8, borrowCount: 423 },
  3: { title: '百年孤独', author: '加西亚·马尔克斯', cover: 'https://picsum.photos/seed/bainiangudu/200/280', categoryId: 1, rating: 4.7, borrowCount: 398 },
  4: { title: 'JavaScript高级程序设计', author: 'Matt Frisbie', cover: 'https://picsum.photos/seed/jsbook/200/280', categoryId: 2, rating: 4.6, borrowCount: 356 },
  5: { title: '人类简史', author: '尤瓦尔·赫拉利', cover: 'https://picsum.photos/seed/renleijianshi/200/280', categoryId: 3, rating: 4.7, borrowCount: 412 },
  6: { title: '原则', author: '瑞·达利欧', cover: 'https://picsum.photos/seed/yuanze/200/280', categoryId: 4, rating: 4.5, borrowCount: 287 },
  7: { title: '小王子', author: '安托万·德·圣-埃克苏佩里', cover: 'https://picsum.photos/seed/xiaowangzi/200/280', categoryId: 5, rating: 4.8, borrowCount: 345 },
  8: { title: '设计中的设计', author: '原研哉', cover: 'https://picsum.photos/seed/sheji/200/280', categoryId: 7, rating: 4.4, borrowCount: 198 },
  9: { title: '思考，快与慢', author: '丹尼尔·卡尼曼', cover: 'https://picsum.photos/seed/sikao/200/280', categoryId: 8, rating: 4.5, borrowCount: 312 },
  10: { title: '深入浅出React', author: '陈屹', cover: 'https://picsum.photos/seed/reactbook/200/280', categoryId: 2, rating: 4.6, borrowCount: 276 },
  11: { title: '红楼梦', author: '曹雪芹', cover: 'https://picsum.photos/seed/honglou/200/280', categoryId: 1, rating: 4.9, borrowCount: 467 },
  12: { title: '明朝那些事儿', author: '当年明月', cover: 'https://picsum.photos/seed/mingchao/200/280', categoryId: 3, rating: 4.7, borrowCount: 389 },
  13: { title: '黑客与画家', author: 'Paul Graham', cover: 'https://picsum.photos/seed/heike/200/280', categoryId: 2, rating: 4.5, borrowCount: 234 },
  14: { title: '富爸爸穷爸爸', author: '罗伯特·清崎', cover: 'https://picsum.photos/seed/fubaba/200/280', categoryId: 4, rating: 4.3, borrowCount: 345 },
  15: { title: '哈利·波特与魔法石', author: 'J.K.罗琳', cover: 'https://picsum.photos/seed/harrypotter/200/280', categoryId: 6, rating: 4.8, borrowCount: 423 },
  16: { title: '平凡的世界', author: '路遥', cover: 'https://picsum.photos/seed/pingfan/200/280', categoryId: 1, rating: 4.7, borrowCount: 367 },
  17: { title: '算法导论', author: 'Thomas H. Cormen', cover: 'https://picsum.photos/seed/algorithm/200/280', categoryId: 2, rating: 4.6, borrowCount: 289 },
  18: { title: '经济学原理', author: '曼昆', cover: 'https://picsum.photos/seed/economics/200/280', categoryId: 4, rating: 4.4, borrowCount: 267 },
  19: { title: '挪威的森林', author: '村上春树', cover: 'https://picsum.photos/seed/norwei/200/280', categoryId: 1, rating: 4.5, borrowCount: 312 },
  20: { title: '机器学习实战', author: 'Peter Harrington', cover: 'https://picsum.photos/seed/mlbook/200/280', categoryId: 2, rating: 4.4, borrowCount: 245 },
};

// 合并真实标题
booksData.list = booksData.list.map(book => {
  if (realBookTitles[book.id]) {
    return { ...book, ...realBookTitles[book.id] };
  }
  return book;
});

// ==================== 轮播图 ====================
const banners = [
  { id: 1, image: 'https://picsum.photos/seed/banner1/1200/400', title: '2024年度好书推荐', link: '/books?tag=推荐' },
  { id: 2, image: 'https://picsum.photos/seed/banner2/1200/400', title: '新书上架·科技前沿', link: '/books?category=2' },
  { id: 3, image: 'https://picsum.photos/seed/banner3/1200/400', title: '暑期阅读计划', link: '/books?tag=暑期' },
  { id: 4, image: 'https://picsum.photos/seed/banner4/1200/400', title: '经典文学·重温经典', link: '/books?category=1' },
];

// ==================== 公告 ====================
const announcements = [
  { id: 1, title: '图书馆暑期开放时间调整通知', date: '2024-07-01', type: 'notice' },
  { id: 2, title: '「书香校园」读书分享会报名开启', date: '2024-06-28', type: 'event' },
  { id: 3, title: '新增2000册电子图书资源', date: '2024-06-25', type: 'news' },
  { id: 4, title: '借阅规则更新：最长借阅期延长至60天', date: '2024-06-20', type: 'notice' },
];

// ==================== 用户评论数据 ====================
const commentsData = Mock.mock({
  'list|30': [
    {
      'id|+1': 1,
      bookId: '@integer(1, 20)',
      userId: '@integer(1, 10)',
      userName: '@cname',
      avatar: 'https://picsum.photos/seed/avatar@integer(1,50)/40/40',
      'rating|1-5': 1,
      content: '@csentence(10, 50)',
      createTime: '@date("yyyy-MM-dd")',
      'likes|0-100': 1,
    },
  ],
});

// ==================== 借阅记录 ====================
const borrowRecords = Mock.mock({
  'list|20': [
    {
      'id|+1': 1,
      bookId: '@integer(1, 20)',
      userId: '@integer(1, 5)',
      borrowDate: '@date("yyyy-MM-dd")',
      'dueDate|1': ['@date("2024-08-01")', '@date("2024-08-15")', '@date("2024-07-20")'],
      returnDate: '@pick([null, "@date(\"yyyy-MM-dd\")"])',
      'status|1': ['borrowing', 'returned', 'overdue'],
    },
  ],
});

// ==================== 用户数据 ====================
const users = [
  { id: 1, username: 'admin', password: 'admin123', nickname: '管理员', avatar: '', role: 'admin', email: 'admin@library.com', phone: '13800138000', registerDate: '2024-01-01', status: 'active' },
  { id: 2, username: 'user1', password: '123456', nickname: '读书人小王', avatar: 'https://picsum.photos/seed/user1/40/40', role: 'user', email: 'user1@example.com', phone: '13900139001', registerDate: '2024-03-15', status: 'active' },
  { id: 3, username: 'zhangsan', password: '123456', nickname: '张三', avatar: 'https://picsum.photos/seed/user2/40/40', role: 'user', email: 'zhangsan@example.com', phone: '13900139002', registerDate: '2024-04-20', status: 'active' },
  { id: 4, username: 'lisi', password: '123456', nickname: '李四', avatar: 'https://picsum.photos/seed/user3/40/40', role: 'user', email: 'lisi@example.com', phone: '13900139003', registerDate: '2024-05-10', status: 'active' },
  { id: 5, username: 'wangwu', password: '123456', nickname: '王五', avatar: 'https://picsum.photos/seed/user4/40/40', role: 'user', email: 'wangwu@example.com', phone: '13900139004', registerDate: '2024-06-01', status: 'inactive' },
];

// ==================== 推荐数据 ====================
const getRecommendations = (userId) => {
  // 模拟根据用户ID返回不同推荐
  const allBooks = [...booksData.list];
  const shuffled = Mock.mock('@shuffle(true)').shuffle(allBooks);
  return {
    hotRecommend: shuffled.slice(0, 6),      // 热门推荐
    collaborative: shuffled.slice(6, 12),      // 协同过滤
    behaviorBased: shuffled.slice(12, 18),     // 基于行为
    categoryBased: shuffled.slice(18, 24),     // 分类偏好
  };
};

// ==================== 导出所有数据 ====================
export {
  categories,
  booksData,
  banners,
  announcements,
  commentsData,
  borrowRecords,
  users,
  getRecommendations,
};

// ==================== Mock API 拦截配置 ====================
// 设置 Mock.js 拦截 Ajax 请求
Mock.setup({ timeout: '200-600' });

// 图书列表
Mock.mock(/\/api\/books(\?.*)?$/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost');
  const page = parseInt(url.searchParams.get('page')) || 1;
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 12;
  const categoryId = url.searchParams.get('categoryId');
  const keyword = url.searchParams.get('keyword');
  const sort = url.searchParams.get('sort') || 'newest';
  const minRating = url.searchParams.get('minRating');
  const tag = url.searchParams.get('tag');

  let filtered = [...booksData.list];

  // 分类筛选
  if (categoryId) {
    filtered = filtered.filter(b => b.categoryId === parseInt(categoryId));
  }
  // 关键词搜索
  if (keyword) {
    const kw = keyword.toLowerCase();
    filtered = filtered.filter(b =>
      b.title.toLowerCase().includes(kw) ||
      b.author.toLowerCase().includes(kw) ||
      b.isbn.includes(kw)
    );
  }
  // 评分筛选
  if (minRating) {
    filtered = filtered.filter(b => b.rating >= parseFloat(minRating));
  }
  // 标签筛选
  if (tag) {
    filtered = filtered.filter(b => b.tags.includes(tag));
  }
  // 排序
  switch (sort) {
    case 'rating': filtered.sort((a, b) => b.rating - a.rating); break;
    case 'borrowCount': filtered.sort((a, b) => b.borrowCount - a.borrowCount); break;
    case 'newest':
    default: filtered.sort((a, b) => new Date(b.createTime) - new Date(a.createTime)); break;
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const list = filtered.slice(start, start + pageSize);

  return { code: 200, data: { list, total, page, pageSize } };
});

// 图书详情
Mock.mock(/\/api\/books\/\d+$/, 'get', (options) => {
  const id = parseInt(options.url.match(/\/api\/books\/(\d+)/)[1]);
  const book = booksData.list.find(b => b.id === id);
  if (!book) return { code: 404, message: '图书不存在' };

  // 获取相似推荐（同分类）
  const similar = booksData.list
    .filter(b => b.categoryId === book.categoryId && b.id !== book.id)
    .slice(0, 6);

  // 获取评论
  const comments = commentsData.list
    .filter(c => c.bookId === id)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime));

  return {
    code: 200,
    data: {
      ...book,
      similarBooks: similar,
      comments,
    },
  };
});

// 分类列表
Mock.mock('/api/categories', 'get', {
  code: 200,
  data: categories,
});

// 轮播图
Mock.mock('/api/banners', 'get', {
  code: 200,
  data: banners,
});

// 公告
Mock.mock('/api/announcements', 'get', {
  code: 200,
  data: announcements,
});

// 热门榜单
Mock.mock('/api/books/hot', 'get', () => {
  const sorted = [...booksData.list].sort((a, b) => b.borrowCount - a.borrowCount);
  return {
    code: 200,
    data: {
      borrowTop: sorted.slice(0, 10),
      ratingTop: [...booksData.list].sort((a, b) => b.rating - a.rating).slice(0, 10),
      newBooks: [...booksData.list].sort((a, b) => new Date(b.createTime) - new Date(a.createTime)).slice(0, 10),
    },
  };
});

// 个性化推荐
Mock.mock(/\/api\/recommendations/, 'get', () => {
  const userId = 2; // 默认用户
  return {
    code: 200,
    data: getRecommendations(userId),
  };
});

// 登录
Mock.mock('/api/user/login', 'post', (options) => {
  const { username, password } = JSON.parse(options.body);
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    return {
      code: 200,
      data: {
        token: 'mock-token-' + user.id,
        user: { ...user, password: undefined },
      },
    };
  }
  return { code: 401, message: '用户名或密码错误' };
});

// 注册
Mock.mock('/api/user/register', 'post', (options) => {
  const { username, password, nickname } = JSON.parse(options.body);
  if (users.find(u => u.username === username)) {
    return { code: 400, message: '用户名已存在' };
  }
  const newUser = {
    id: users.length + 1,
    username,
    password,
    nickname: nickname || username,
    avatar: '',
    role: 'user',
    email: '',
    phone: '',
    registerDate: new Date().toISOString().split('T')[0],
    status: 'active',
  };
  users.push(newUser);
  return {
    code: 200,
    data: {
      token: 'mock-token-' + newUser.id,
      user: { ...newUser, password: undefined },
    },
  };
});

// 用户信息
Mock.mock('/api/user/info', 'get', {
  code: 200,
  data: users[1], // 默认返回user1
});

// 收藏列表
Mock.mock('/api/user/favorites', 'get', () => {
  const favBookIds = [1, 3, 5, 7, 10, 15];
  const favBooks = booksData.list.filter(b => favBookIds.includes(b.id));
  return { code: 200, data: favBooks };
});

// 添加收藏
Mock.mock(/\/api\/user\/favorites\/\d+/, 'post', { code: 200, message: '收藏成功' });
// 取消收藏
Mock.mock(/\/api\/user\/favorites\/\d+/, 'delete', { code: 200, message: '取消收藏成功' });

// 借阅列表
Mock.mock('/api/user/borrows', 'get', () => ({
  code: 200,
  data: borrowRecords.list,
}));

// 借阅图书
Mock.mock(/\/api\/books\/\d+\/borrow/, 'post', { code: 200, message: '借阅成功' });
// 归还图书
Mock.mock(/\/api\/borrows\/\d+\/return/, 'post', { code: 200, message: '归还成功' });

// 评论列表
Mock.mock(/\/api\/books\/\d+\/comments/, 'get', (options) => {
  const bookId = parseInt(options.url.match(/\/api\/books\/(\d+)\/comments/)[1]);
  const comments = commentsData.list.filter(c => c.bookId === bookId);
  return { code: 200, data: comments };
});

// 添加评论
Mock.mock('/api/comments', 'post', { code: 200, message: '评论成功' });

// 浏览历史
Mock.mock('/api/user/history', 'get', () => {
  const history = [1, 3, 5, 7, 10, 15, 20, 2, 8, 12].map(id =>
    booksData.list.find(b => b.id === id)
  ).filter(Boolean);
  return { code: 200, data: history };
});

// ========== 管理员接口 ==========
// 全部用户
Mock.mock('/api/admin/users', 'get', () => ({
  code: 200,
  data: users.map(u => ({ ...u, password: undefined })),
}));

// 全部借阅
Mock.mock('/api/admin/borrows', 'get', () => ({
  code: 200,
  data: borrowRecords.list,
}));

// 数据统计
Mock.mock('/api/admin/stats', 'get', () => ({
  code: 200,
  data: {
    totalBooks: booksData.list.length,
    totalUsers: users.length,
    totalBorrows: borrowRecords.list.length,
    currentBorrowing: borrowRecords.list.filter(r => r.status === 'borrowing').length,
    overdueCount: borrowRecords.list.filter(r => r.status === 'overdue').length,
    categoryStats: categories.map(c => ({
      name: c.name,
      value: booksData.list.filter(b => b.categoryId === c.id).length,
    })),
    monthlyBorrows: [
      { month: '1月', count: 45 }, { month: '2月', count: 38 },
      { month: '3月', count: 52 }, { month: '4月', count: 61 },
      { month: '5月', count: 55 }, { month: '6月', count: 72 },
      { month: '7月', count: 68 }, { month: '8月', count: 80 },
      { month: '9月', count: 75 }, { month: '10月', count: 85 },
      { month: '11月', count: 70 }, { month: '12月', count: 90 },
    ],
    topBooks: booksData.list
      .sort((a, b) => b.borrowCount - a.borrowCount)
      .slice(0, 10)
      .map(b => ({ name: b.title, value: b.borrowCount })),
  },
}));
