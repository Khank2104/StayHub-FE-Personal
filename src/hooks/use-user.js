import { useEffect, useState } from "react";
import authApi from "../apis/auth-api";
import { notification } from "antd";

const useUser = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await authApi.list();
            console.log('User list response:', response);
            // Handle various possible response structures
            const userList = response.users || response.data?.users || (Array.isArray(response) ? response : []);
            setUsers(userList);
        } catch (error) {
            console.error('Error fetching users:', error);
            notification.error({
                message: 'Lỗi tải danh sách người dùng',
                description: typeof error === 'string' ? error : 'Bạn không có quyền truy cập hoặc phiên đăng nhập hết hạn.',
                placement: 'topRight'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return {
        users,
        loading,
        refresh: fetchData
    };
};

export default useUser;
