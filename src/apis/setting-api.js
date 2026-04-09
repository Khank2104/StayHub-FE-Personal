import axiosClient from "./axios-client";

const settingApi = {
    get: () => {
        return axiosClient.get("/settings");
    },
    update: (data) => {
        return axiosClient.put("/settings/update", data);
    }
};

export default settingApi;
