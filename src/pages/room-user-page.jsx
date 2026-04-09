import React, { useMemo, useState } from 'react';
import { 
    Typography, 
    Card, 
    Row, 
    Col, 
    Tag, 
    Button, 
    Spin, 
    Empty, 
    Modal, 
    Divider, 
    Space 
} from 'antd';
import { 
    HomeOutlined, 
    UserOutlined, 
    DollarCircleOutlined,
    InfoCircleOutlined,
    CheckCircleOutlined,
    PlusOutlined
} from '@ant-design/icons';
import useRoom from '../hooks/use-room';

const { Title, Text } = Typography;

const RoomUserPage = () => {
    const { rooms, loading } = useRoom({ isAvailable: 'all' });
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    // Lấy ID người dùng từ token (cơ chế an toàn bảo mật)
    const currentUserId = useMemo(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                return payload.id || payload._id;
            } catch (e) {
                console.error("Lỗi giải mã token", e);
            }
        }
        
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        return user?._id || user?.id;
    }, []);

    // Lọc ra các phòng mà user này đang thuê
    const myRooms = useMemo(() => {
        if (!rooms || !currentUserId) return [];
        return rooms.filter(room => room.tenantId === currentUserId);
    }, [rooms, currentUserId]);

    const handleViewDetail = (room) => {
        setSelectedRoom(room);
        setIsDetailModalOpen(true);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Spin size="large" className="mb-4" />
                <Text type="secondary">Đang tải thông tin phòng của bạn...</Text>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8">
            <div className="mb-8">
                <Title level={2} className="m-0 font-black text-gray-900 tracking-tight">Phòng của tôi</Title>
                <Text type="secondary" className="text-gray-500 font-medium text-base">Xem thông tin chi tiết về không gian mà bạn đang thuê.</Text>
            </div>

            {myRooms.length > 0 ? (
                <Row gutter={[24, 24]}>
                    {myRooms.map((room) => (
                        <Col xs={24} sm={12} lg={8} xl={8} key={room._id}>
                            <Card 
                                hoverable 
                                className="rounded-[32px] border-none shadow-md hover:shadow-xl transition-all duration-300 group overflow-hidden bg-white"
                                bodyStyle={{ padding: '24px' }}
                                onClick={() => handleViewDetail(room)}
                            >
                                <div className="h-48 w-full relative -mt-6 -mx-6 mb-6 overflow-hidden bg-gray-100">
                                    {room.imgSrc && room.imgSrc.length > 0 && room.imgSrc[0] ? (
                                        <img 
                                            src={room.imgSrc[0]} 
                                            alt={`Phòng ${room.roomNumber}`} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-indigo-100 to-white flex flex-col items-center justify-center text-indigo-300">
                                            <HomeOutlined className="text-5xl mb-2 opacity-50" />
                                            <Text className="text-indigo-400 font-medium text-xs">Ảnh phòng chưa cập nhật</Text>
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4">
                                        <Tag color="green" className="rounded-full px-3 py-1 font-bold text-[10px] uppercase shadow-md m-0 border-none bg-emerald-500/90 text-white backdrop-blur-md">
                                            Đang thuê
                                        </Tag>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <Title level={3} className="m-0 font-extrabold text-gray-900 leading-tight">
                                        Phòng {room.roomNumber}
                                    </Title>
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {room.services?.slice(0, 3).map((s, idx) => (
                                            <Tag key={idx} className="m-0 text-[10px] bg-indigo-50 border-none text-indigo-600 font-bold">{s}</Tag>
                                        ))}
                                        {room.services?.length > 3 && <Text className="text-[10px] text-gray-400 font-medium">+{room.services.length - 3}</Text>}
                                    </div>
                                </div>

                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl group-hover:bg-white transition-colors border border-gray-100/50">
                                        <div className="flex items-center gap-2">
                                            <UserOutlined className="text-gray-400" />
                                            <Text className="text-xs text-gray-500 font-medium">Sức chứa tối đa:</Text>
                                        </div>
                                        <Text className="text-sm font-bold text-gray-800">{room.maxOccupants || 1} khách / {room.vehicleCount || 0} xe</Text>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl group-hover:bg-white transition-colors border border-gray-100/50">
                                        <div className="flex items-center gap-2">
                                            <DollarCircleOutlined className="text-gray-400" />
                                            <Text className="text-xs text-gray-500 font-medium">Giá thuê hàng tháng:</Text>
                                        </div>
                                        <Text className="text-base font-extrabold text-indigo-600">{room.price?.toLocaleString()}đ</Text>
                                    </div>
                                </div>

                                <Button 
                                    className="w-full rounded-2xl h-11 font-bold text-sm bg-gray-50 border-none text-gray-600 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm"
                                >
                                    Xem chi tiết phòng
                                </Button>
                            </Card>
                        </Col>
                    ))}
                </Row>
            ) : (
                <div className="bg-white rounded-[32px] p-12 text-center shadow-sm max-w-2xl mx-auto border border-gray-50">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <HomeOutlined className="text-4xl text-gray-300" />
                    </div>
                    <Title level={3} className="text-gray-800 font-bold mb-2">Chưa có phòng thuê nào</Title>
                    <Text className="text-gray-500 font-medium text-base block mb-8">Hiện tại hệ thống chưa ghi nhận bạn đang thuê phòng nào. Vui lòng liên hệ ban quản lý nếu có sai sót.</Text>
                    <Button type="primary" className="bg-indigo-600 rounded-2xl h-12 px-8 font-bold border-none" onClick={() => window.location.href = '/contracts'}>
                        Xem hợp đồng của tôi
                    </Button>
                </div>
            )}

            {/* Chi tiết Phòng Modal */}
            <Modal
                title={null}
                open={isDetailModalOpen}
                onCancel={() => setIsDetailModalOpen(false)}
                footer={null}
                width={800}
                centered
                className="rounded-[40px] overflow-hidden"
            >
                {selectedRoom && (
                    <div className="relative">
                        {/* Banner Image */}
                        <div className="h-64 w-full relative overflow-hidden bg-gray-100">
                            {selectedRoom.imgSrc && selectedRoom.imgSrc.length > 0 && selectedRoom.imgSrc[0] ? (
                                <img 
                                    src={selectedRoom.imgSrc[0]} 
                                    alt={`Phòng ${selectedRoom.roomNumber}`} 
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gradient-to-br from-indigo-100/50 to-gray-50">
                                    <HomeOutlined className="text-6xl mb-2 text-indigo-200" />
                                    <Text className="text-indigo-300 font-medium tracking-wide">Chưa có hình ảnh không gian</Text>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/30 to-transparent flex items-end p-8">
                                <div>
                                    <Text className="text-white/80 font-bold uppercase tracking-widest text-[10px] mb-1 block">Không gian của bạn</Text>
                                    <Title level={1} className="m-0 text-white font-black tracking-tight">
                                        Phòng {selectedRoom.roomNumber}
                                    </Title>
                                </div>
                            </div>
                        </div>

                        <div className="p-8">
                            <Row gutter={24}>
                                <Col span={14}>
                                    <div className="mb-8 p-6 bg-gray-50 rounded-[32px] border border-gray-100/50">
                                        <Title level={5} className="mb-6 font-extrabold text-gray-800 flex items-center gap-2 uppercase text-[10px] tracking-widest">
                                            <InfoCircleOutlined className="text-indigo-600 text-sm" /> Chi tiết quy mô phòng
                                        </Title>
                                        <Row gutter={[24, 24]}>
                                            <Col span={12}>
                                                <Space direction="vertical" size={2}>
                                                    <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Số người ở tối đa</Text>
                                                    <Text className="text-lg font-black text-gray-700">{selectedRoom.maxOccupants || 1} Khách</Text>
                                                </Space>
                                            </Col>
                                            <Col span={12}>
                                                <Space direction="vertical" size={2}>
                                                    <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Số lượt gửi xe</Text>
                                                    <Text className="text-lg font-black text-gray-700">{selectedRoom.vehicleCount || 0} Xe</Text>
                                                </Space>
                                            </Col>
                                        </Row>
                                    </div>

                                    <div className="mb-0">
                                        <Title level={5} className="mb-4 font-extrabold text-gray-800 flex items-center gap-2 uppercase text-[10px] tracking-widest">
                                            <CheckCircleOutlined className="text-emerald-500 text-sm" /> Trang bị & Tiện ích
                                        </Title>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedRoom.services?.map((s, idx) => (
                                                <Tag key={idx} color="default" className="m-0 rounded-xl px-4 py-2 font-bold border-none text-indigo-700 bg-indigo-50 shadow-sm flex items-center gap-2 text-xs">
                                                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" /> {s}
                                                </Tag>
                                            ))}
                                            {(!selectedRoom.services || selectedRoom.services.length === 0) && (
                                                <Text type="secondary" className="italic text-sm text-gray-400">Phòng chưa được cấu hình thông tin tiện ích chi tiết.</Text>
                                            )}
                                        </div>
                                    </div>
                                </Col>

                                <Col span={10}>
                                    <div className="p-8 bg-indigo-600 rounded-[32px] text-white h-full relative overflow-hidden shadow-2xl shadow-indigo-200">
                                        <DollarCircleOutlined className="absolute -right-8 -bottom-8 text-9xl opacity-10" />
                                        <Title level={5} className="mb-8 text-indigo-200 font-extrabold uppercase text-[10px] tracking-widest">Thông tin tài chính</Title>
                                        
                                        <div className="space-y-6 relative z-10">
                                            <div>
                                                <Text className="text-white/70 block mb-1 font-medium text-xs">Giá phòng cố định / tháng</Text>
                                                <Title level={2} className="m-0 text-white font-black">{selectedRoom.price?.toLocaleString()}đ</Title>
                                            </div>
                                            
                                            <Divider className="border-white/20 my-0" />

                                            <div>
                                                <Text className="text-white/70 block mb-1 font-medium text-[10px] uppercase tracking-widest">Tình trạng thanh toán</Text>
                                                <Button type="text" className="bg-white/10 text-white border-none rounded-xl font-bold mt-1 px-4 text-xs h-8 hover:bg-white/20">
                                                    Xem hóa đơn &rarr;
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>

                            <div className="mt-8 flex justify-center pt-6 border-t border-gray-100 gap-3">
                                <Button type="text" onClick={() => setIsDetailModalOpen(false)} className="rounded-full px-8 font-bold text-gray-400 hover:text-gray-600 hover:bg-gray-50 h-11">
                                    Đóng cửa sổ
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default RoomUserPage;
