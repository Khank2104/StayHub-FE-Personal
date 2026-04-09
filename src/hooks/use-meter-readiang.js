import { useEffect, useState } from "react";
import meterApi from "../apis/meter-readiang-api";
import { notification } from "antd";

const useMeterReading = () => {
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await meterApi.list();
            setReadings(response.data || []);
        } catch (error) {
            console.error('Error fetching meter readings:', error);
            notification.error({
                message: 'Lỗi tải chỉ số',
                description: 'Không thể kết nối với máy chủ.',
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
        readings,
        loading,
        refresh: fetchData
    };
};

export default useMeterReading;
