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
  updateUser: (id, data) => {
    return axiosClient.put(`/users/update/${id}`, data);
  },
  deleteUser: (id) => {
    return axiosClient.delete(`/users/delete/${id}`);
  },
};

export default authApi;
