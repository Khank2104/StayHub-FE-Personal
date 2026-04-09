import { useState, useEffect, useCallback } from "react";
import invoiceApi from "../apis/invoice-api";
import { notification } from "antd";

const useInvoice = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchInvoices = useCallback(async () => {
        setLoading(true);
        try {
            const response = await invoiceApi.list();
            setInvoices(response.data || []);
        } catch (error) {
            console.error("Error fetching invoices:", error);
            notification.error({
                message: "Lỗi",
                description: "Không thể tải danh sách hóa đơn.",
                placement: "topRight"
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    return {
        invoices,
        loading,
        refresh: fetchInvoices
    };
};

export default useInvoice;
