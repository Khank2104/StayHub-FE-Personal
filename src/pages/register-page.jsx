import React from 'react';
import { Form, Input, Button, Typography, Card, Divider, Space, Checkbox } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, HomeOutlined, GoogleOutlined, GithubOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/use-auth';

const { Title, Text } = Typography;

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const onFinish = async (values) => {
    try {
      await register(values);
      navigate('/login');
    } catch (error) {
      console.log('Register failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] py-12 px-4 sm:px-6 lg:px-8">
      <Card 
        className="w-full max-w-md shadow-2xl rounded-3xl border-none overflow-hidden"
        bodyStyle={{ padding: '40px' }}
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <HomeOutlined className="text-white text-3xl" />
          </div>
          <Title level={2} className="m-0 tracking-tight font-extrabold text-gray-800">Tạo tài khoản</Title>
          <Text type="secondary" className="text-base">Bắt đầu hành trình quản lý chuyên nghiệp cùng StayHub</Text>
        </div>

        <Form
          name="register_form"
          layout="vertical"
          size="large"
          onFinish={onFinish}
          requiredMark={false}
        >
          <Form.Item
            name="fullname"
            label={<span className="font-semibold text-gray-600">Họ và tên</span>}
            rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
          >
            <Input 
              prefix={<UserOutlined className="text-gray-400 mr-2" />} 
              placeholder="Nguyễn Văn A" 
              className="rounded-xl h-12"
            />
          </Form.Item>

          <Form.Item
            name="email"
            label={<span className="font-semibold text-gray-600">Email</span>}
            rules={[{ required: true, message: 'Vui lòng nhập email!' }, { type: 'email', message: 'Email không hợp lệ!' }]}
          >
            <Input 
              prefix={<MailOutlined className="text-gray-400 mr-2" />} 
              placeholder="example@stayhub.vn" 
              className="rounded-xl h-12"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span className="font-semibold text-gray-600">Mật khẩu</span>}
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }, { min: 6, message: 'Mật khẩu phải từ 6 ký tự!' }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-gray-400 mr-2" />}
              placeholder="••••••••"
              className="rounded-xl h-12"
            />
          </Form.Item>

          <Form.Item
            name="confirm"
            label={<span className="font-semibold text-gray-600">Xác nhận mật khẩu</span>}
            dependencies={['password']}
            rules={[
              { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-gray-400 mr-2" />}
              placeholder="••••••••"
              className="rounded-xl h-12"
            />
          </Form.Item>

          <Form.Item name="agreement" valuePropName="checked" rules={[
            { validator: (_, value) => value ? Promise.resolve() : Promise.reject(new Error('Bạn phải đồng ý với các điều khoản!')) },
          ]}>
            <Checkbox className="text-gray-500 text-sm">
              Tôi đồng ý với <a href="#" className="font-bold text-indigo-600">Điều khoản & Chính sách</a> của StayHub
            </Checkbox>
          </Form.Item>

          <Form.Item className="mb-4">
            <Button 
              type="primary" 
              htmlType="submit" 
              className="w-full h-12 rounded-xl bg-indigo-600 border-none font-bold text-lg shadow-lg shadow-indigo-100 hover:scale-[1.02] transition-transform"
            >
              Đăng ký ngay
            </Button>
          </Form.Item>

          <div className="text-center mt-6">
            <span className="text-gray-500">Đã có tài khoản?</span>
            <Link to="/login" className="ml-2 text-indigo-600 font-bold hover:text-indigo-800 transition-colors">
              Đăng nhập ngay
            </Link>
          </div>

          <Divider plain><span className="text-gray-400 text-xs uppercase tracking-widest px-2">Hoặc đăng ký với</span></Divider>

          <Space className="w-full justify-center gap-4 mt-2">
            <Button icon={<GoogleOutlined />} className="rounded-xl h-12 w-12 hover:bg-red-50 hover:text-red-500 border-gray-200" />
            <Button icon={<GithubOutlined />} className="rounded-xl h-12 w-12 hover:bg-gray-100 hover:text-black border-gray-200" />
          </Space>
        </Form>
      </Card>
    </div>
  );
};

export default RegisterPage;
