import axiosClient from "./axios-client";

const contractApi = {
    list: () => {
        return axiosClient.get('/contracts/list');
    },
    create: (data) => {
        return axiosClient.post('/contracts/create', data);
    },
    delete: (id) => {
        return axiosClient.delete(`/contracts/delete/${id}`);
    },
    update: (id, data) => {
        return axiosClient.put(`/contracts/update/${id}`, data);
    },
    detail: (id) => {
        return axiosClient.get(`/contracts/detail/${id}`);
    },
    listByUser: (userId) => {
        return axiosClient.get(`/contracts/list/${userId}`);
    }
}

export default contractApi;