import axiosClient from "./axios-client";

const invoiceApi = {
    list: () => {
        return axiosClient.get("/invoices/list");
    },
    create: (data) => {
        return axiosClient.post("/invoices/create", data);
    },
    update: (id, data) => {
        return axiosClient.put(`/invoices/update/${id}`, data);
    },
    delete: (id) => {
        return axiosClient.delete(`/invoices/delete/${id}`);
    },
    detail: (id) => {
        return axiosClient.get(`/invoices/detail/${id}`);
    },
    updateStatus: (id, status) => {
        return axiosClient.patch(`/invoices/status/${id}`, { status });
    },
    listInvoicesByUser: (userId) => {
        return axiosClient.get(`/invoices/list/${userId}`);
    }
};

export default invoiceApi;
