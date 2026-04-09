import { useEffect, useState } from "react";
import tenantApi from "../apis/tenant-api";

const useTenant = () => {
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await tenantApi.list();
            setTenants(Array.isArray(response) ? response : (response.data || []));
            console.log(tenants);
        } catch (error) {
            console.error('Error fetching tenants:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return {
        tenants,
        loading,
        refresh: fetchData
    };
};

export default useTenant;
