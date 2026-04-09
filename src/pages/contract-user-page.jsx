import React, { useMemo, useState, useEffect } from 'react';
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
    FileTextOutlined, 
    CalendarOutlined, 
    HomeOutlined, 
    DollarCircleOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    PrinterOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import contractApi from '../apis/contract-api';

const { Title, Text } = Typography;

const ContractUserPage = () => {
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedContract, setSelectedContract] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Lấy ID người dùng từ token (giống như phần hóa đơn)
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

    useEffect(() => {
        const fetchContracts = async () => {
            if (!currentUserId) {
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const response = await contractApi.listByUser(currentUserId);
                setContracts(response.data || []);
            } catch (error) {
                console.error("Lỗi khi tải hợp đồng:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchContracts();
    }, [currentUserId]);

    const handleViewDetail = (contract) => {
        setSelectedContract(contract);
        setIsModalOpen(true);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Spin size="large" className="mb-4" />
                <Text type="secondary">Đang tải hợp đồng của bạn...</Text>
            </div>
        );
    }

    const activeContractsCount = contracts.filter(c => c.status === 'active').length;

    return (
        <div className="p-4 md:p-8">
            <div className="mb-8">
                <Title level={2} className="m-0 font-black text-gray-900 tracking-tight">Hợp đồng của tôi</Title>
                <Text type="secondary" className="text-gray-500 font-medium text-base">Xem lại các thông tin pháp lý và dịch vụ bạn đã đăng ký.</Text>
            </div>

            {/* Overview Stats */}
            <Row gutter={[24, 24]} className="mb-10">
                <Col xs={24} sm={12}>
                    <Card className="rounded-[32px] border-none shadow-sm h-full flex flex-col justify-center bg-gradient-to-br from-indigo-50 to-white overflow-hidden relative">
                        <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500 opacity-5 rounded-full -mr-16 -mt-16"></div>
                        <FileTextOutlined className="text-4xl text-indigo-400 mb-4 opacity-50" />
                        <Text className="text-indigo-400 font-bold uppercase text-[10px] tracking-widest block mb-2">TỔNG SỐ HỢP ĐỒNG</Text>
                        <Title level={2} className="m-0 font-black text-indigo-600">{contracts.length} <span className="text-lg font-medium text-indigo-300">bản</span></Title>
                    </Card>
                </Col>
                <Col xs={24} sm={12}>
                    <Card className="rounded-[32px] border-none shadow-sm h-full flex flex-col justify-center bg-gradient-to-br from-emerald-50 to-white overflow-hidden relative">
                        <CheckCircleOutlined className="text-4xl text-emerald-400 mb-4 opacity-50" />
                        <Text className="text-emerald-500 font-bold uppercase text-[10px] tracking-widest block mb-2">ĐANG CÓ HIỆU LỰC</Text>
                        <Title level={2} className="m-0 font-black text-emerald-500">{activeContractsCount} <span className="text-lg font-medium text-emerald-300">phòng</span></Title>
                    </Card>
                </Col>
            </Row>

            <Title level={4} className="mb-6 font-bold flex items-center text-gray-800">
                <div className="w-1.5 h-6 bg-indigo-600 rounded-full mr-3"></div>
                Danh sách hợp đồng
            </Title>

            {contracts.length > 0 ? (
                <Row gutter={[24, 24]}>
                    {contracts.map((contract) => (
                        <Col xs={24} sm={12} lg={8} key={contract._id}>
                            <Card 
                                bordered={false} 
                                className={`rounded-[32px] shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group h-full border ${contract.status === 'active' ? 'border-emerald-50/50' : 'border-gray-100 opacity-70'}`}
                                onClick={() => handleViewDetail(contract)}
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${contract.status === 'active' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                                        <FileTextOutlined />
                                    </div>
                                    <Tag color={contract.status === 'active' ? 'emerald' : 'gray'} className="rounded-full px-3 py-1 border-none font-bold shadow-sm uppercase text-[10px]">
                                        {contract.status === 'active' ? 'Đang hiệu lực' : 'Đã kết thúc'}
                                    </Tag>
                                </div>
                                <Text type="secondary" className="font-bold text-[10px] uppercase tracking-widest text-gray-400 block mb-1">
                                    Phòng: {contract.roomId?.roomNumber || '...'}
                                </Text>
                                <Title level={3} className={`m-0 font-black mb-6 ${contract.status === 'active' ? 'text-gray-800' : 'text-gray-500'}`}>
                                    {contract.price?.toLocaleString()}đ <span className="text-sm text-gray-400 font-medium">/ tháng</span>
                                </Title>
                                
                                <div className="bg-gray-50 rounded-2xl p-3 flex justify-between items-center group-hover:bg-indigo-50 transition-colors">
                                    <span className="text-gray-500 font-medium text-xs flex items-center gap-2">
                                        <CalendarOutlined /> Đến: {dayjs(contract.endDate).format('DD/MM/YYYY')}
                                    </span>
                                    <Button type="link" className="p-0 text-indigo-600 font-bold m-0 h-auto">Chi tiết &rarr;</Button>
                                </div>
                            </Card>
                        </Col>
                    ))}
                </Row>
            ) : (
                <div className="bg-white rounded-[32px] p-12 text-center shadow-sm">
                    <Empty description={<Text className="text-gray-400 font-medium text-lg">Bạn chưa có hợp đồng nào</Text>} />
                </div>
            )}

            {/* Chi tiết Hợp đồng */}
            <Modal
                title={null}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={700}
                centered
                className="rounded-[40px] overflow-hidden"
            >
                {selectedContract && (
                    <div className="p-4 md:p-8">
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex items-center gap-6">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${selectedContract.status === 'active' ? 'bg-indigo-600 shadow-indigo-100' : 'bg-gray-400 shadow-gray-100'}`}>
                                    <FileTextOutlined className="text-2xl text-white" />
                                </div>
                                <div>
                                    <Title level={2} className="m-0 font-black text-gray-900 tracking-tight">Chi tiết Hợp đồng</Title>
                                    <div className="flex items-center gap-3 mt-1">
                                        <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">#{selectedContract._id?.slice(-8)}</Text>
                                        <Tag color={selectedContract.status === 'active' ? 'emerald' : 'default'} className="rounded-lg border-none font-bold m-0">
                                            {selectedContract.status === 'active' ? 'Đang hiệu lực' : 'Hợp đồng đã đóng'}
                                        </Tag>
                                    </div>
                                </div>
                            </div>
                            <Button icon={<PrinterOutlined />} className="rounded-2xl h-11 px-4 flex items-center justify-center font-bold border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-200 transition-colors">Yêu cầu In</Button>
                        </div>

                        <div className="bg-gray-50/80 rounded-[32px] p-6 mb-6">
                            <Row gutter={[24, 24]}>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phòng thuê</Text>
                                        <Text className="text-base font-black text-gray-800 flex items-center gap-2">
                                            <HomeOutlined className="text-indigo-600" /> 
                                            Phòng {selectedContract.roomId?.roomNumber || '...'}
                                        </Text>
                                    </Space>
                                </Col>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sức chứa cam kết</Text>
                                        <Text className="text-base font-bold text-gray-700">
                                            {selectedContract.actualOccupants || 1} người - {selectedContract.vehicleCount || 0} xe
                                        </Text>
                                    </Space>
                                </Col>
                                <Divider className="my-1 border-gray-200" />
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ngày ký hợp đồng</Text>
                                        <Text className="text-sm font-bold text-gray-700">{dayjs(selectedContract.startDate).format('DD/MM/YYYY')}</Text>
                                    </Space>
                                </Col>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ngày hết hạn (dự kiến)</Text>
                                        <div className="flex items-center gap-1">
                                            <ClockCircleOutlined className="text-amber-500" />
                                            <Text className="text-sm font-bold text-indigo-600">{dayjs(selectedContract.endDate).format('DD/MM/YYYY')}</Text>
                                        </div>
                                    </Space>
                                </Col>
                            </Row>
                        </div>

                        <Card className="rounded-[32px] border-none shadow-sm mb-6 bg-white border border-gray-100 overflow-hidden" bodyStyle={{ padding: '24px' }}>
                            <Title level={5} className="mb-4 font-bold text-gray-800 uppercase text-[10px] tracking-widest text-center border-b border-gray-100 pb-4">Chi phí bảo lưu & Các dịch vụ</Title>
                            <div className="space-y-4 pt-2">
                                <div className="flex justify-between items-center">
                                    <Text className="text-gray-500 font-medium">Giá thuê phòng / Tháng</Text>
                                    <Text className="font-bold text-gray-800 text-lg">{selectedContract.price?.toLocaleString()}đ</Text>
                                </div>
                                <div className="flex justify-between items-center">
                                    <Text className="text-gray-500 font-medium">Tiền cọc giữ chỗ (Cọc hư hại)</Text>
                                    <Text className="font-bold text-emerald-600 text-lg">{selectedContract.deposit?.toLocaleString()}đ</Text>
                                </div>
                                <div className="mt-4 pt-4 border-t border-gray-50">
                                    <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Các dịch vụ đi kèm khi kýHĐ</Text>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedContract.services?.map(s => (
                                            <Tag key={s} color="indigo" className="border-none rounded font-bold">
                                                {s}
                                            </Tag>
                                        ))}
                                        {(!selectedContract.services || selectedContract.services.length === 0) && (
                                            <Text className="text-gray-400 italic text-sm">Chưa đăng ký dịch vụ phụ trội nào.</Text>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <div className="mt-6 flex justify-center">
                            <Button type="text" onClick={() => setIsModalOpen(false)} className="rounded-full px-8 font-bold text-gray-400 hover:text-gray-600">Đóng lại</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default ContractUserPage;
