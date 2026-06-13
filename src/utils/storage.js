/**
 * localStorage 工具函数
 * 用于本地持久化存储用户登录状态、浏览历史、收藏等
 */

const STORAGE_KEYS = {
  TOKEN: 'book_token',
  USER: 'book_user',
  HISTORY: 'book_history',
  FAVORITES: 'book_favorites',
  CART: 'book_cart',
  PREFERENCES: 'book_preferences',
};

// ==================== 通用方法 ====================
export const storage = {
  get(key) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('localStorage写入失败:', e);
    }
  },
  remove(key) {
    localStorage.removeItem(key);
  },
  clear() {
    localStorage.clear();
  },
};

// ==================== 用户相关 ====================
export const getToken = () => storage.get(STORAGE_KEYS.TOKEN);
export const setToken = (token) => storage.set(STORAGE_KEYS.TOKEN, token);
export const removeToken = () => storage.remove(STORAGE_KEYS.TOKEN);

export const getUser = () => storage.get(STORAGE_KEYS.USER);
export const setUser = (user) => storage.set(STORAGE_KEYS.USER, user);
export const removeUser = () => storage.remove(STORAGE_KEYS.USER);

// ==================== 浏览历史 ====================
const MAX_HISTORY = 50;

export const getHistory = () => storage.get(STORAGE_KEYS.HISTORY) || [];

// 添加浏览记录（去重，最新的放前面）
export const addHistory = (book) => {
  let history = getHistory();
  // 移除已存在的记录
  history = history.filter(h => h.id !== book.id);
  // 添加新记录到开头
  history.unshift({ ...book, viewTime: new Date().toISOString() });
  // 限制最大记录数
  if (history.length > MAX_HISTORY) {
    history = history.slice(0, MAX_HISTORY);
  }
  storage.set(STORAGE_KEYS.HISTORY, history);
};

export const clearHistory = () => storage.remove(STORAGE_KEYS.HISTORY);

// ==================== 收藏相关 ====================
export const getFavorites = () => storage.get(STORAGE_KEYS.FAVORITES) || [];

export const addFavorite = (book) => {
  const favorites = getFavorites();
  if (!favorites.find(f => f.id === book.id)) {
    favorites.unshift({ ...book, favTime: new Date().toISOString() });
    storage.set(STORAGE_KEYS.FAVORITES, favorites);
  }
};

export const removeFavorite = (bookId) => {
  let favorites = getFavorites();
  favorites = favorites.filter(f => f.id !== bookId);
  storage.set(STORAGE_KEYS.FAVORITES, favorites);
};

export const isFavorite = (bookId) => {
  return getFavorites().some(f => f.id === bookId);
};

// ==================== 借阅相关 ====================
export const getMyBorrows = () => storage.get('book_borrows') || [];

export const addBorrow = (book) => {
  const borrows = getMyBorrows();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30); // 30天借阅期
  borrows.unshift({
    id: Date.now(),
    bookId: book.id,
    bookTitle: book.title,
    bookCover: book.cover,
    borrowDate: new Date().toISOString().split('T')[0],
    dueDate: dueDate.toISOString().split('T')[0],
    returnDate: null,
    status: 'borrowing',
  });
  storage.set('book_borrows', borrows);
};

export const returnBorrow = (borrowId) => {
  let borrows = getMyBorrows();
  borrows = borrows.map(b =>
    b.id === borrowId
      ? { ...b, status: 'returned', returnDate: new Date().toISOString().split('T')[0] }
      : b
  );
  storage.set('book_borrows', borrows);
};

// ==================== 书单相关 ====================
export const getBooklists = () => storage.get('book_booklists') || [];

export const addBooklist = (name, description = '') => {
  const lists = getBooklists();
  lists.push({
    id: Date.now(),
    name,
    description,
    books: [],
    createTime: new Date().toISOString(),
  });
  storage.set('book_booklists', lists);
  return lists;
};

export const addBookToBooklist = (listId, book) => {
  let lists = getBooklists();
  lists = lists.map(l => {
    if (l.id === listId && !l.books.find(b => b.id === book.id)) {
      return { ...l, books: [...l.books, book] };
    }
    return l;
  });
  storage.set('book_booklists', lists);
};

export const removeBooklist = (listId) => {
  let lists = getBooklists();
  lists = lists.filter(l => l.id !== listId);
  storage.set('book_booklists', lists);
};
