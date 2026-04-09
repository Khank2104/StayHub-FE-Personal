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
    DollarCircleOutlined, 
    CheckCircleOutlined, 
    ClockCircleOutlined, 
    PrinterOutlined,
    HomeOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import invoiceApi from '../apis/invoice-api';

const { Title, Text } = Typography;

const InvoiceUserPage = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Lấy ID người dùng từ token để an toàn hơn (bất chấp local storage cũ thiếu _id)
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
        const fetchInvoices = async () => {
            if (!currentUserId) {
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const response = await invoiceApi.listInvoicesByUser(currentUserId);
                setInvoices(response.data || []);
            } catch (error) {
                console.error("Lỗi khi tải hóa đơn:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchInvoices();
    }, [currentUserId]);

    // Các hóa đơn đã lấy về chính là hóa đơn của user
    const myInvoices = invoices;

    const handleViewDetail = (invoice) => {
        setSelectedInvoice(invoice);
        setIsModalOpen(true);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Spin size="large" className="mb-4" />
                <Text type="secondary">Đang tải hóa đơn của bạn...</Text>
            </div>
        );
    }

    const { totalUnpaidAmount, unpaidCount } = myInvoices.reduce((acc, curr) => {
        if (curr.status === 'unpaid') {
            acc.totalUnpaidAmount += curr.price;
            acc.unpaidCount += 1;
        }
        return acc;
    }, { totalUnpaidAmount: 0, unpaidCount: 0 });

    return (
        <div className="p-4 md:p-8">
            <div className="mb-8">
                <Title level={2} className="m-0 font-black text-gray-900 tracking-tight">Hóa đơn & Thanh toán</Title>
                <Text type="secondary" className="text-gray-500 font-medium text-base">Xem và theo dõi tất cả các hóa đơn dịch vụ của bạn.</Text>
            </div>

            {/* Overview Stats */}
            <Row gutter={[24, 24]} className="mb-10">
                <Col xs={24} sm={12}>
                    <Card className="rounded-[32px] border-none shadow-sm h-full flex flex-col justify-center bg-gradient-to-br from-indigo-50 to-white overflow-hidden relative">
                        <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500 opacity-5 rounded-full -mr-16 -mt-16"></div>
                        <FileTextOutlined className="text-4xl text-indigo-400 mb-4 opacity-50" />
                        <Text className="text-indigo-400 font-bold uppercase text-[10px] tracking-widest block mb-2">TỔNG SỐ HÓA ĐƠN</Text>
                        <Title level={2} className="m-0 font-black text-indigo-600">{myInvoices.length} <span className="text-lg font-medium text-indigo-300">hóa đơn</span></Title>
                    </Card>
                </Col>
                <Col xs={24} sm={12}>
                    <Card className={`rounded-[32px] border-none shadow-sm h-full flex flex-col justify-center bg-gradient-to-br overflow-hidden relative ${unpaidCount > 0 ? 'from-amber-50 to-white' : 'from-emerald-50 to-white'}`}>
                        {unpaidCount > 0 ? (
                            <>
                                <DollarCircleOutlined className="text-4xl text-amber-400 mb-4 opacity-50" />
                                <Text className="text-amber-500 font-bold uppercase text-[10px] tracking-widest block mb-2">CẦN THANH TOÁN ({unpaidCount})</Text>
                                <Title level={2} className="m-0 font-black text-amber-500">{totalUnpaidAmount.toLocaleString()}đ</Title>
                                <Button type="primary" className="absolute top-8 right-8 bg-amber-500 hover:!bg-amber-600 border-none rounded-xl font-bold px-6 shadow-md shadow-amber-200">Thanh toán ngay</Button>
                            </>
                        ) : (
                            <>
                                <CheckCircleOutlined className="text-4xl text-emerald-400 mb-4 opacity-50" />
                                <Text className="text-emerald-500 font-bold uppercase text-[10px] tracking-widest block mb-2">TÌNH TRẠNG</Text>
                                <Title level={2} className="m-0 font-black text-emerald-500">Đã thanh toán đủ</Title>
                            </>
                        )}
                    </Card>
                </Col>
            </Row>

            <Title level={4} className="mb-6 font-bold flex items-center text-gray-800">
                <div className="w-1.5 h-6 bg-indigo-600 rounded-full mr-3"></div>
                Danh sách hóa đơn
            </Title>

            {myInvoices.length > 0 ? (
                <Row gutter={[24, 24]}>
                    {myInvoices.map((invoice) => (
                        <Col xs={24} sm={12} lg={8} key={invoice._id}>
                            <Card 
                                bordered={false} 
                                className="rounded-[32px] shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group h-full border border-gray-50/50"
                                onClick={() => handleViewDetail(invoice)}
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-500'}`}>
                                        <FileTextOutlined />
                                    </div>
                                    <Tag color={invoice.status === 'paid' ? 'emerald' : 'error'} className="rounded-full px-3 py-1 border-none font-bold shadow-sm uppercase text-[10px]">
                                        {invoice.status === 'paid' ? 'Đã thu tiền' : 'Chưa nộp tiền'}
                                    </Tag>
                                </div>
                                <Text type="secondary" className="font-bold text-[10px] uppercase tracking-widest text-gray-400 block mb-1">
                                    Ngày lập: {dayjs(invoice.createdAt).format('DD/MM/YYYY')}
                                </Text>
                                <Title level={3} className={`m-0 font-black mb-6 ${invoice.status === 'paid' ? 'text-gray-800' : 'text-rose-600'}`}>
                                    {invoice.price?.toLocaleString()}đ
                                </Title>
                                
                                <div className="bg-gray-50 rounded-2xl p-3 flex justify-between items-center group-hover:bg-indigo-50 transition-colors">
                                    <span className="text-gray-500 font-medium text-xs flex items-center gap-2">
                                        <HomeOutlined /> Phòng {invoice.roomId?.roomNumber || '...'}
                                    </span>
                                    <Button type="link" className="p-0 text-indigo-600 font-bold m-0 h-auto">Chi tiết &rarr;</Button>
                                </div>
                            </Card>
                        </Col>
                    ))}
                </Row>
            ) : (
                <div className="bg-white rounded-[32px] p-12 text-center shadow-sm">
                    <Empty description={<Text className="text-gray-400 font-medium text-lg">Bạn chưa có hóa đơn nào</Text>} />
                </div>
            )}

            {/* Chi tiết Hóa đơn */}
            <Modal
                title={null}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={600}
                centered
                className="rounded-[40px] overflow-hidden"
            >
                {selectedInvoice && (
                    <div className="p-8">
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex items-center gap-6">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${selectedInvoice.status === 'paid' ? 'bg-emerald-500 shadow-emerald-100' : 'bg-rose-500 shadow-rose-100'}`}>
                                    <FileTextOutlined className="text-2xl text-white" />
                                </div>
                                <div>
                                    <Title level={2} className="m-0 font-black text-gray-900 tracking-tight">Chi tiết Hóa đơn</Title>
                                    <div className="flex items-center gap-3 mt-1">
                                        <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">#{selectedInvoice._id?.slice(-8)}</Text>
                                    </div>
                                </div>
                            </div>
                            <Button icon={<PrinterOutlined />} className="rounded-2xl h-11 w-11 flex items-center justify-center font-bold border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-200 transition-colors" />
                        </div>

                        <div className="bg-gray-50 rounded-[32px] p-6 mb-6">
                            <Row gutter={[24, 24]}>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phòng</Text>
                                        <Text className="text-base font-black text-gray-800 flex items-center gap-2">
                                            <HomeOutlined className="text-indigo-600" /> 
                                            Phòng {selectedInvoice.roomId?.roomNumber || '...'}
                                        </Text>
                                    </Space>
                                </Col>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Trạng thái</Text>
                                        <Tag color={selectedInvoice.status === 'paid' ? 'emerald' : 'error'} className="rounded-lg border-none font-bold m-0">
                                            {selectedInvoice.status === 'paid' ? 'Đã hoàn tất thanh toán' : 'Chưa thanh toán'}
                                        </Tag>
                                    </Space>
                                </Col>
                                <Divider className="my-1 border-gray-200" />
                                <Col span={24}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ngày lập hóa đơn</Text>
                                        <Text className="text-sm font-bold text-gray-700">{dayjs(selectedInvoice.createdAt).format('DD/MM/YYYY HH:mm')}</Text>
                                    </Space>
                                </Col>
                            </Row>
                        </div>

                        <Card className="rounded-[32px] border-none shadow-sm mb-6 bg-white border border-gray-100 overflow-hidden" bodyStyle={{ padding: '24px' }}>
                            <Title level={5} className="mb-4 font-bold text-gray-800 uppercase text-[10px] tracking-widest text-center border-b border-gray-100 pb-4">Chi tiết bảng kê chi phí</Title>
                            <div className="space-y-4 pt-2">
                                <div className="flex justify-between items-center">
                                    <Text className="text-gray-500 font-medium">Tiền thuê phòng</Text>
                                    <Text className="font-bold text-gray-800">{selectedInvoice.roomPrice?.toLocaleString() || 0}đ</Text>
                                </div>
                                <div className="flex justify-between items-center">
                                    <Text className="text-gray-500 font-medium">Tiền điện</Text>
                                    <Text className="font-bold text-amber-600">{selectedInvoice.electricityCost?.toLocaleString() || 0}đ</Text>
                                </div>
                                <div className="flex justify-between items-center">
                                    <Text className="text-gray-500 font-medium">Tiền nước</Text>
                                    <Text className="font-bold text-blue-500">{selectedInvoice.waterCost?.toLocaleString() || 0}đ</Text>
                                </div>
                                <div className="flex justify-between items-center">
                                    <Text className="text-gray-500 font-medium">Tiền gửi xe</Text>
                                    <Text className="font-bold text-gray-600">{selectedInvoice.parkingCost?.toLocaleString() || 0}đ</Text>
                                </div>
                                <div className="flex justify-between items-center">
                                    <Text className="text-gray-500 font-medium">Phí dịch vụ chung</Text>
                                    <Text className="font-bold text-indigo-600">{selectedInvoice.serviceCost?.toLocaleString() || 0}đ</Text>
                                </div>
                            </div>
                        </Card>

                        <div className={`rounded-[32px] p-8 text-white relative overflow-hidden group ${selectedInvoice.status === 'paid' ? 'bg-emerald-500' : 'bg-indigo-600'}`}>
                            {selectedInvoice.status === 'paid' ? (
                                <CheckCircleOutlined className="absolute -right-6 -bottom-6 text-9xl opacity-10" />
                            ) : (
                                <DollarCircleOutlined className="absolute -right-6 -bottom-6 text-9xl opacity-10" />
                            )}
                            <Space direction="vertical" size="small" className="relative z-10 w-full text-center">
                                <Text className="text-white/80 text-xs font-bold uppercase tracking-widest block">Tổng cộng cần thanh toán</Text>
                                <Title level={1} className="m-0 text-white font-black">{selectedInvoice.price?.toLocaleString()}đ</Title>
                            </Space>
                            {selectedInvoice.status !== 'paid' && (
                                <Button className="w-full mt-8 bg-white text-indigo-600 border-none font-bold h-12 rounded-2xl hover:scale-105 transition-transform shadow-lg">
                                    Thanh toán ngay
                                </Button>
                            )}
                        </div>

                        <div className="mt-6 flex justify-center">
                            <Button type="text" onClick={() => setIsModalOpen(false)} className="rounded-full px-8 font-bold text-gray-400 hover:text-gray-600">Đóng lại</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default InvoiceUserPage;
