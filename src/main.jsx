/**
 * 应用入口文件
 * 引入 Mock 数据、全局样式
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './mock/data'; // 引入 Mock.js 数据（开发环境拦截 Ajax 请求）
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
