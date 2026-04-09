import axiosClient from "./axios-client";

const roomApi = {
    list: () => {
        return axiosClient.get('/rooms/list');
    },
    create: (data) => {
        return axiosClient.post('/rooms/create', data);
    },
    update: (id, data) => {
        return axiosClient.put(`/rooms/update/${id}`, data);
    },
    delete: (id) => {
        return axiosClient.delete(`/rooms/delete/${id}`);
    },
    getById: (id) => {
        return axiosClient.get(`/rooms/get/${id}`);
    },
    getDetail: (id) => {
        return axiosClient.get(`/rooms/detail/${id}`);
    }
}

export default roomApi;