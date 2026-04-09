import { useEffect, useState } from "react";
import roomApi from "../apis/room-api";

const useRoom = (params = {}) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await roomApi.list(params);
      console.log('Room data:', response);
      // Giả sử backend trả về response trực tiếp là array hoặc wrap trong data
      setRooms(Array.isArray(response) ? response : (response.data || []));
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    rooms,
    loading,
    refresh: fetchData
  };
};

export default useRoom;