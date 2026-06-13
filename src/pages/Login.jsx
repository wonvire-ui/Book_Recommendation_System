/**
 * 用户登录页面
 * 账号密码登录、表单校验、登录后跳转
 */
import { Card, Form, Input, Button, message, Divider } from 'antd';
import { UserOutlined, LockOutlined, BookOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../store/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  // 表单提交
  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/user/login', {
        username: values.username,
        password: values.password,
      });
      const data = res.data?.data || res.data;
      login(data.user, data.token);
      message.success(`欢迎回来，${data.user.nickname || data.user.username}！`);

      // 跳转到之前想访问的页面或首页
      const redirect = searchParams.get('redirect') || '/';
      navigate(redirect);
    } catch (e) {
      message.error('用户名或密码错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: 420, margin: '40px auto', padding: '0 16px',
    }}>
      <Card
        style={{ borderRadius: 16, boxShadow: '0 8px 40px rgba(0,0,0,0.08)' }}
        styles={{ body: { padding: '40px 32px' } }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <BookOutlined style={{ fontSize: 36, color: '#fff' }} />
          </div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>登录 BookHub</h2>
          <p style={{ color: '#999', marginTop: 8 }}>开启你的阅读之旅</p>
        </div>

        <Form
          name="login"
          onFinish={onFinish}
          size="large"
          autoComplete="off"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#999' }} />}
              placeholder="用户名"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#999' }} />}
              placeholder="密码"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: 44, borderRadius: 8,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                fontSize: 16,
              }}
            >
              登 录
            </Button>
          </Form.Item>
        </Form>

        <Divider plain style={{ fontSize: 13, color: '#999' }}>还没有账号？</Divider>

        <Button
          block
          size="large"
          style={{ borderRadius: 8 }}
          onClick={() => navigate('/register')}
        >
          立即注册
        </Button>

        {/* 提示 */}
        <div style={{ marginTop: 20, padding: 12, background: '#f6f8fa', borderRadius: 8, fontSize: 12, color: '#888' }}>
          <strong>测试账号：</strong><br />
          管理员：admin / admin123<br />
          普通用户：user1 / 123456
        </div>
      </Card>
    </div>
  );
}
