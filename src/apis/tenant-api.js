import axiosClient from "./axios-client";

const tenantApi = {
    list: () => {
        return axiosClient.get('/tenants/list');
    },
    create: (data) => {
        return axiosClient.post('/tenants/create', data);
    },
    update: (id, data) => {
        return axiosClient.put(`/tenants/update/${id}`, data);
    },
    delete: (id) => {
        return axiosClient.delete(`/tenants/delete/${id}`);
    },
    getById: (id) => {
        return axiosClient.get(`/tenants/get/${id}`);
    }
}

export default tenantApi;
