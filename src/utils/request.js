/**
 * Axios 请求封装
 * 统一处理请求拦截、错误提示、Token注入
 */
import axios from 'axios';
import { message } from 'antd';
import { getToken, removeToken, removeUser } from './storage';

// 创建 Axios 实例
const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// 请求拦截器：自动注入 Token
request.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理错误
request.interceptors.response.use(
  (response) => {
    const res = response.data;
    // Mock.js 返回的数据直接取 data
    if (res.code === 200) {
      return res.data !== undefined ? res.data : res;
    }
    // 业务错误
    message.error(res.message || '请求失败');
    return Promise.reject(new Error(res.message || '请求失败'));
  },
  (error) => {
    // 网络错误或服务端错误
    if (error.response) {
      const status = error.response.status;
      switch (status) {
        case 401:
          message.error('登录已过期，请重新登录');
          removeToken();
          removeUser();
          window.location.href = '/login';
          break;
        case 403:
          message.error('没有权限访问');
          break;
        case 404:
          message.error('请求的资源不存在');
          break;
        case 500:
          message.error('服务器错误');
          break;
        default:
          message.error(`请求错误 (${status})`);
      }
    } else if (error.code === 'ECONNABORTED') {
      message.error('请求超时，请稍后重试');
    } else {
      message.error('网络连接失败');
    }
    return Promise.reject(error);
  }
);

export default request;
