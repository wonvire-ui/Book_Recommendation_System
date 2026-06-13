/**
 * 用户认证状态管理
 * 使用 React Context + useReducer 管理全局用户登录状态
 */
import { createContext, useContext, useReducer, useEffect } from 'react';
import { getUser, setUser, removeUser, getToken, setToken, removeToken } from '../utils/storage';

// 初始状态
const initialState = {
  user: null,
  token: null,
  isLoggedIn: false,
};

// Reducer 处理状态变化
function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        user: action.payload.user,
        token: action.payload.token,
        isLoggedIn: true,
      };
    case 'LOGOUT':
      return {
        user: null,
        token: null,
        isLoggedIn: false,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    default:
      return state;
  }
}

const AuthContext = createContext(null);

// Provider 组件：包裹整个应用
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // 应用启动时从 localStorage 恢复登录状态
  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (token && user) {
      dispatch({ type: 'LOGIN', payload: { user, token } });
    }
  }, []);

  // 登录操作
  const login = (userData, token) => {
    setToken(token);
    setUser(userData);
    dispatch({ type: 'LOGIN', payload: { user: userData, token } });
  };

  // 登出操作
  const logout = () => {
    removeToken();
    removeUser();
    dispatch({ type: 'LOGOUT' });
  };

  // 更新用户信息
  const updateUser = (userInfo) => {
    const updatedUser = { ...state.user, ...userInfo };
    setUser(updatedUser);
    dispatch({ type: 'UPDATE_USER', payload: userInfo });
  };

  const value = {
    ...state,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 自定义 Hook：方便组件获取认证状态
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内部使用');
  }
  return context;
}

export default AuthContext;
