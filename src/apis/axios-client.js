import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:4000/api', // Giả sử API bắt đầu bằng /api
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor xử lý token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor xử lý lỗi global
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Xử lý lỗi tập trung tại đây
    const message = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!';
    return Promise.reject(message);
  }
);

export default axiosClient;
