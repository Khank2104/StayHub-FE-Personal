import React from 'react';
import { Form, Input, Button, Checkbox, Typography, Card, Divider, Space } from 'antd';
import { UserOutlined, LockOutlined, GoogleOutlined, GithubOutlined, HomeOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/use-auth';

const { Title, Text } = Typography;

const LoginPage = () => {
  const { login, loading } = useAuth();

  const onFinish = async (values) => {
    try {
      await login(values.email, values.password);
    } catch (error) {
      console.log('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] py-12 px-4 sm:px-6 lg:px-8">
      <Card 
        className="w-full max-w-md shadow-2xl rounded-3xl border-none overflow-hidden"
        bodyStyle={{ padding: '48px 40px' }}
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <HomeOutlined className="text-white text-3xl" />
          </div>
          <Title level={2} className="m-0 tracking-tight font-extrabold text-gray-800">Chào mừng trở lại!</Title>
          <Text type="secondary" className="text-base">Vui lòng đăng nhập để quản lý StayHub của bạn</Text>
        </div>

        <Form
          name="login_form"
          layout="vertical"
          size="large"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          requiredMark={false}
        >
          <Form.Item
            name="email"
            label={<span className="font-semibold text-gray-600">Email</span>}
            rules={[{ required: true, message: 'Vui lòng nhập email!' }, { type: 'email', message: 'Email không hợp lệ!' }]}
          >
            <Input 
              prefix={<UserOutlined className="text-gray-400 mr-2" />} 
              placeholder="admin@stayhub.vn" 
              className="rounded-xl h-12 border-gray-200 hover:border-indigo-400 focus:border-indigo-600"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span className="font-semibold text-gray-600">Mật khẩu</span>}
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-gray-400 mr-2" />}
              placeholder="••••••••"
              className="rounded-xl h-12 border-gray-200 hover:border-indigo-400 focus:border-indigo-600"
            />
          </Form.Item>

          <div className="flex items-center justify-between mb-6">
            <a className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors" href="">
              Quên mật khẩu?
            </a>
          </div>

          <Form.Item className="mb-4">
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              className="w-full h-12 rounded-xl bg-indigo-600 border-none font-bold text-lg shadow-lg shadow-indigo-100 hover:scale-[1.02] transition-transform"
            >
              Đăng nhập
            </Button>
          </Form.Item>

          <div className="text-center mt-6">
            <Text className="text-gray-500">Chưa có tài khoản?</Text>
            <Link to="/register" className="ml-2 text-indigo-600 font-bold hover:text-indigo-800 transition-colors">
              Đăng ký ngay
            </Link>
          </div>

          <Divider plain><span className="text-gray-400 text-xs uppercase tracking-widest px-2">Hoặc đăng nhập với</span></Divider>

          <Space className="w-full justify-center gap-4 mt-2">
            <Button icon={<GoogleOutlined />} className="rounded-xl flex items-center justify-center h-12 w-12 hover:bg-red-50 hover:text-red-500 border-gray-200" />
            <Button icon={<GithubOutlined />} className="rounded-xl flex items-center justify-center h-12 w-12 hover:bg-gray-100 hover:text-black border-gray-200" />
          </Space>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
