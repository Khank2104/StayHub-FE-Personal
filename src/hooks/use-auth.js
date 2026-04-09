import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notification } from 'antd';
import authApi from '../apis/auth-api';

const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await authApi.login(email, password);
      const userData = response.user; // Dữ liệu nằm trong object user

      // Lưu thông tin vào localStorage
      localStorage.setItem('token', userData.token);
      localStorage.setItem('user', JSON.stringify({
        _id: userData._id || userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role
      }));

      notification.success({
        message: 'Đăng nhập thành công',
        description: `Chào mừng ${userData.name} quay trở lại!`,
        placement: 'topRight'
      });

      navigate('/'); // Chuyển hướng về trang chủ
      return response;
    } catch (error) {
      notification.error({
        message: 'Đăng nhập thất bại',
        description: error.toString(),
        placement: 'topRight'
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const response = await authApi.register(data);
      notification.success({
        message: 'Đăng ký thành công',
        description: `Chào mừng ${response.user?.name || ''} đã gia nhập StayHub!`,
        placement: 'topRight'
      });
      navigate('/login');
      return response;
    } catch (error) {
      notification.error({
        message: 'Đăng ký thất bại',
        description: error.toString(),
        placement: 'topRight'
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    notification.info({
      message: 'Đã đăng xuất',
      placement: 'topRight'
    });
  };

  return {
    login,
    register,
    logout,
    loading
  };
};

export default useAuth;
