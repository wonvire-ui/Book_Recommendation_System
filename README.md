# 图书推荐系统 📚

基于 React + Vite + Ant Design 的图书推荐系统，支持图书浏览、个性化推荐、借阅管理等功能。

## 功能模块

- **首页** — 轮播图、分类导航、热门/高分/新书排行榜、猜你喜欢
- **图书浏览** — 搜索、分类筛选、排序、网格/列表视图切换、分页
- **个性化推荐** — 热门推荐、协同过滤、基于行为偏好推荐
- **用户交互** — 借阅/归还、收藏、评论、浏览历史、书单管理
- **个人中心** — 基本信息、我的借阅、我的收藏、浏览历史
- **管理员后台** — 数据看板、图书管理、用户管理、借阅管理

## 技术栈

- **React 18** + **Vite** 构建工具
- **Ant Design 5** UI 组件库
- **React Router v6** 路由管理
- **Mock.js** 模拟后端 API 数据
- **ECharts** 数据可视化

## 快速开始

### 环境要求

- Node.js >= 18

### 安装与运行

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 浏览器打开 http://localhost:5173/
```

### 构建生产版本

```bash
npm run build
npm run preview   # 预览构建结果
```

### 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 普通用户 | admin | 123456 |
| 管理员 | admin | 123456 |

> 注：管理员账号登录后需在 URL 后添加 `/admin` 进入后台管理页面。

## 项目结构

```
src/
├── components/      # 公共组件（Layout、BookCard、SearchBar 等）
├── pages/           # 页面组件
│   ├── Home/        # 首页
│   ├── BookList/    # 图书列表
│   ├── BookDetail/  # 图书详情
│   ├── Recommend/   # 个性化推荐
│   ├── Login/       # 登录
│   ├── Register/    # 注册
│   ├── Profile/     # 个人中心
│   └── Admin/       # 管理员后台
├── store/           # 全局状态管理
├── mock/            # Mock 数据
└── utils/           # 工具函数
```

## License

MIT
