import { useState, useEffect } from 'react';
import contractApi from '../apis/contract-api';
import { notification } from 'antd';

const useContract = () => {
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchContracts = async () => {
        setLoading(true);
        try {
            const response = await contractApi.list();
            // response đã là object { message, data } từ axiosClient interceptor
            setContracts(response.data || []);
        } catch (error) {
            console.error('Error fetching contracts:', error);
            notification.error({
                message: 'Lỗi',
                description: 'Không thể tải danh sách hợp đồng.',
                placement: 'topRight'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContracts();
    }, []);

    return {
        contracts,
        loading,
        refresh: fetchContracts
    };
};

export default useContract;
