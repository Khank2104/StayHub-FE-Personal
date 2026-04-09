import axiosClient from "./axios-client";

const utilityApi = {
    list: () => {
        return axiosClient.get('/meter-readings/list');
    },
    create: (data) => {
        return axiosClient.post('/meter-readings/create', data);
    },
    update: (id, data) => {
        return axiosClient.put(`/meter-readings/update/${id}`, data);
    },
    delete: (id) => {
        return axiosClient.delete(`/meter-readings/delete/${id}`);
    },
    getByRoomId: (roomId) => {
        return axiosClient.get(`/meter-readings/get/${roomId}`);
    }
}

export default utilityApi;
