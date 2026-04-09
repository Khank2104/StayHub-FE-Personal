import axiosClient from './axios-client';

const authApi = {
  login: (email, password) => {
    return axiosClient.post('/users/login', { email, password });
  },
  register: (data) => {
    return axiosClient.post('/users/create', data);
  },
  list: () => {
    return axiosClient.get('/users/list');
  },
  activateUser: (id) => {
    return axiosClient.put(`/users/activate/${id}`);
  },
};

export default authApi;
