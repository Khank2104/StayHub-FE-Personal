import React, { useState } from 'react';
import { 
    Table, Tag, Button, Typography, Card, Space, Row, Col, 
    Modal, Form, Select, InputNumber, notification, 
    Tooltip, Breadcrumb, Popconfirm, Badge, Divider
} from 'antd';
import { 
    PlusOutlined, 
    SearchOutlined, 
    EditOutlined, 
    DeleteOutlined, 
    ReloadOutlined,
    FileTextOutlined,
    DollarCircleOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    InfoCircleOutlined,
    PrinterOutlined,
    HomeOutlined,
    UserOutlined
} from '@ant-design/icons';
import useInvoice from '../hooks/use-invoice';
import useRoom from '../hooks/use-room';
import useUser from '../hooks/use-user';
import useContract from '../hooks/use-contract';
import invoiceApi from '../apis/invoice-api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const InvoicePage = () => {
    const { invoices, loading, refresh } = useInvoice();
    const { rooms } = useRoom();
    const { users } = useUser();
    const { contracts } = useContract();
    
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [form] = Form.useForm();
    const [submitting, setSubmitting] = useState(false);

    const handleOpenForm = (invoice = null) => {
        if (invoice) {
            setEditingId(invoice._id);
            form.setFieldsValue({
                ...invoice,
                contractId: invoice.contractId?._id || invoice.contractId,
                roomId: invoice.roomId?._id || invoice.roomId,
                userId: invoice.userId?._id || invoice.userId,
            });
        } else {
            setEditingId(null);
            form.resetFields();
        }
        setIsFormModalOpen(true);
    };

    const handleViewDetail = (invoice) => {
        setSelectedInvoice(invoice);
        setIsDetailModalOpen(true);
    };

    const onDelete = async (id) => {
        try {
            await invoiceApi.delete(id);
            notification.success({ message: 'Thành công', description: 'Đã xóa hóa đơn.' });
            refresh();
        } catch (error) {
            notification.error({ message: 'Lỗi', description: typeof error === 'string' ? error : 'Không thể xóa hóa đơn.' });
        }
    };

    const onFinish = async (values) => {
        setSubmitting(true);
        try {
            if (editingId) {
                await invoiceApi.update(editingId, values);
                notification.success({ message: 'Thành công', description: 'Đã cập nhật hóa đơn.' });
            } else {
                await invoiceApi.create(values);
                notification.success({ message: 'Thành công', description: 'Đã tạo hóa đơn mới.' });
            }
            setIsFormModalOpen(false);
            refresh();
        } catch (error) {
            notification.error({ message: 'Lỗi', description: typeof error === 'string' ? error : 'Có lỗi xảy ra.' });
        } finally {
            setSubmitting(false);
        }
    };

    const toggleStatus = async (record) => {
        const newStatus = record.status === 'paid' ? 'unpaid' : 'paid';
        try {
            await invoiceApi.updateStatus(record._id, newStatus);
            notification.success({ message: 'Thành công', description: `Đã cập nhật trạng thái hóa đơn sang ${newStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}.` });
            refresh();
        } catch (error) {
            notification.error({ message: 'Lỗi', description: 'Không thể cập nhật trạng thái.' });
        }
    };

    const handleContractChange = (contractId) => {
        const selectedContract = contracts.find(c => c._id === contractId);
        if (selectedContract) {
            form.setFieldsValue({
                roomId: selectedContract.roomId?._id || selectedContract.roomId,
                userId: selectedContract.userId?._id || selectedContract.userId,
            });
        }
    };

    const handleRoomChange = (roomId) => {
        const contract = contracts.find(c => (c.roomId?._id || c.roomId) === roomId && c.status === 'active');
        if (contract) {
            form.setFieldsValue({
                userId: contract.userId?._id || contract.userId,
                contractId: contract._id
            });
        }
    };

    const handleUserChange = (userId) => {
        const contract = contracts.find(c => (c.userId?._id || c.userId) === userId && c.status === 'active');
        if (contract) {
            form.setFieldsValue({
                roomId: contract.roomId?._id || contract.roomId,
                contractId: contract._id
            });
        }
    };

    const columns = [
        {
            title: 'HÓA ĐƠN / PHÒNG',
            key: 'info',
            render: (_, record) => {
                const room = rooms.find(r => r._id === (record.roomId?._id || record.roomId));
                return (
                    <Space size="middle">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${record.status === 'paid' ? 'bg-emerald-50' : 'bg-amber-50'}`}>
                            <FileTextOutlined className={record.status === 'paid' ? 'text-emerald-600' : 'text-amber-600'} />
                        </div>
                        <div className="flex flex-col">
                            <Text className="font-bold text-gray-800">
                                Phòng {room?.roomNumber || '...'}
                            </Text>
                            <Text className="text-[10px] text-gray-400 font-medium uppercase">
                                ID: {record._id?.slice(-6)}
                            </Text>
                        </div>
                    </Space>
                );
            }
        },
        {
            title: 'KHÁCH THUÊ',
            key: 'user',
            render: (_, record) => {
                const user = users.find(u => u._id === (record.userId?._id || record.userId));
                return (
                    <Space>
                        <UserOutlined className="text-gray-300" />
                        <Text className="font-medium text-gray-700">{user?.name || 'Không xác định'}</Text>
                    </Space>
                );
            }
        },
        {
            title: 'NGÀY TẠO',
            dataIndex: 'createdAt',
            render: (date) => <Text className="text-xs text-gray-500">{dayjs(date).format('DD/MM/YYYY HH:mm')}</Text>
        },
        {
            title: 'TỔNG TIỀN',
            dataIndex: 'price',
            render: (price) => <Text className="font-bold text-indigo-600">{price?.toLocaleString()}đ</Text>
        },
        {
            title: 'TRẠNG THÁI',
            dataIndex: 'status',
            render: (status, record) => (
                <Popconfirm 
                    title="Thay đổi trạng thái?" 
                    description={`Chuyển sang ${status === 'paid' ? 'Chưa thanh toán' : 'Đã thanh toán'}?`}
                    onConfirm={() => toggleStatus(record)}
                >
                    <Tag 
                        color={status === 'paid' ? 'emerald' : 'warning'} 
                        className="rounded-full px-3 cursor-pointer border-none font-bold text-[10px] uppercase"
                    >
                        {status === 'paid' ? 'Đã thu tiền' : 'Chưa thu tiền'}
                    </Tag>
                </Popconfirm>
            )
        },
        {
            title: 'THAO TÁC',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Tooltip title="Chi tiết">
                        <Button type="text" shape="circle" icon={<InfoCircleOutlined className="text-gray-400" />} onClick={() => handleViewDetail(record)} />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button type="text" shape="circle" icon={<EditOutlined className="text-indigo-400" />} onClick={() => handleOpenForm(record)} />
                    </Tooltip>
                    <Popconfirm title="Xóa hóa đơn này?" onConfirm={() => onDelete(record._id)}>
                        <Button type="text" shape="circle" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const stats = {
        total: invoices.length,
        paid: invoices.filter(i => i.status === 'paid').length,
        unpaid: invoices.filter(i => i.status === 'unpaid').length,
        totalAmount: invoices.reduce((sum, curr) => sum + (curr.price || 0), 0)
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <Breadcrumb 
                        className="mb-2"
                        items={[{ title: 'Hệ thống' }, { title: 'Quản lý thu chi' }, { title: 'Hóa đơn' }]}
                    />
                    <Title level={2} className="m-0 font-black text-gray-900 tracking-tight">Quản lý Hóa đơn</Title>
                    <Text type="secondary" className="text-gray-400 font-medium">Theo dõi và quản lý các khoản thu từ phòng cho thuê.</Text>
                </div>
                <Space>
                    <Button icon={<ReloadOutlined />} onClick={refresh} className="rounded-xl h-11">Làm mới</Button>
                    <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={() => handleOpenForm()}
                        className="bg-indigo-600 rounded-xl h-11 px-6 font-bold border-none"
                    >
                        Tạo hóa đơn
                    </Button>
                </Space>
            </div>

            <Row gutter={[24, 24]} className="mb-8">
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm h-full flex flex-col justify-center">
                        <Space direction="vertical" size={0}>
                            <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Doanh thu tổng</Text>
                            <Title level={2} className="m-0 font-black text-indigo-600">{stats.totalAmount.toLocaleString()}đ</Title>
                        </Space>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm h-full flex flex-col justify-center border-l-4 border-emerald-500">
                        <Space direction="vertical" size={0}>
                            <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Đã thanh toán</Text>
                            <Title level={2} className="m-0 font-black text-emerald-500">{stats.paid}</Title>
                        </Space>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm h-full flex flex-col justify-center border-l-4 border-amber-500">
                        <Space direction="vertical" size={0}>
                            <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Chờ thanh toán</Text>
                            <Title level={2} className="m-0 font-black text-amber-500">{stats.unpaid}</Title>
                        </Space>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm bg-gradient-to-br from-indigo-600 to-violet-700 text-white group overflow-hidden relative min-h-[100px]">
                        <DollarCircleOutlined className="absolute -right-4 -bottom-4 text-7xl opacity-10 group-hover:scale-110 transition-transform" />
                        <Title level={4} className="m-0 text-white font-black">STAYHUB Finance</Title>
                        <Text className="text-white/60 text-xs">Phân tích dòng tiền Pro</Text>
                    </Card>
                </Col>
            </Row>

            <Card className="rounded-[40px] border-none shadow-sm overflow-hidden bg-white">
                <Table 
                    columns={columns} 
                    dataSource={invoices} 
                    loading={loading}
                    rowKey="_id"
                    pagination={{ pageSize: 8 }}
                    className="custom-table"
                />
            </Card>

            {/* Modal Form */}
            <Modal
                title={<Title level={4} className="m-0 font-bold">{editingId ? 'Cập nhật hóa đơn' : 'Tạo hóa đơn mới'}</Title>}
                open={isFormModalOpen}
                onCancel={() => setIsFormModalOpen(false)}
                footer={null}
                width={500}
                centered
                className="rounded-3xl overflow-hidden"
            >
                <Form form={form} layout="vertical" onFinish={onFinish} className="mt-6">
                    <Form.Item name="contractId" label="Từ hợp đồng" rules={[{ required: true }]}>
                        <Select placeholder="Chọn hợp đồng liên quan" className="rounded-xl h-11" onChange={handleContractChange}>
                            {contracts.map(c => (
                                <Select.Option key={c._id} value={c._id}>
                                    HĐ #{c._id?.slice(-6)} - Phòng {rooms.find(r => r._id === (c.roomId?._id || c.roomId))?.roomNumber}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="roomId" label="Phòng" rules={[{ required: true }]}>
                        <Select placeholder="Chọn phòng" className="rounded-xl h-11" onChange={handleRoomChange}>
                            {rooms.map(r => <Select.Option key={r._id} value={r._id}>Phòng {r.roomNumber}</Select.Option>)}
                        </Select>
                    </Form.Item>

                    <Form.Item name="userId" label="Khách hàng" rules={[{ required: true }]}>
                        <Select placeholder="Chọn khách hàng" className="rounded-xl h-11" onChange={handleUserChange}>
                            {users.map(u => <Select.Option key={u._id} value={u._id}>{u.name}</Select.Option>)}
                        </Select>
                    </Form.Item>

                    <Form.Item name="price" label="Số tiền thanh toán thêm (VND)" rules={[{ required: true }]}>
                        <InputNumber 
                            className="w-full rounded-xl h-11 flex items-center" 
                            formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} 
                        />
                    </Form.Item>

                    <Form.Item name="status" label="Trạng thái ban đầu">
                        <Select className="rounded-xl h-11">
                            <Select.Option value="unpaid">Chưa thanh toán</Select.Option>
                            <Select.Option value="paid">Đã thanh toán</Select.Option>
                        </Select>
                    </Form.Item>

                    <div className="flex gap-3 justify-end mt-8">
                        <Button onClick={() => setIsFormModalOpen(false)} className="rounded-2xl h-11 px-6 font-medium">Hủy bỏ</Button>
                        <Button type="primary" htmlType="submit" loading={submitting} className="bg-indigo-600 border-none rounded-2xl h-11 px-10 font-bold">
                            {editingId ? 'Cập nhật' : 'Tạo hóa đơn'}
                        </Button>
                    </div>
                </Form>
            </Modal>

            {/* Modal Chi tiết */}
            <Modal
                title={null}
                open={isDetailModalOpen}
                onCancel={() => setIsDetailModalOpen(false)}
                footer={null}
                width={600}
                centered
                className="rounded-[40px] overflow-hidden"
            >
                {selectedInvoice && (
                    <div className="p-8">
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex items-center gap-6">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${selectedInvoice.status === 'paid' ? 'bg-emerald-500 shadow-emerald-100' : 'bg-amber-500 shadow-amber-100'}`}>
                                    <FileTextOutlined className="text-2xl text-white" />
                                </div>
                                <div>
                                    <Title level={2} className="m-0 font-black text-gray-900 tracking-tight">Chi tiết Hóa đơn</Title>
                                    <div className="flex items-center gap-3 mt-1">
                                        <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">#{selectedInvoice._id?.slice(-8)}</Text>
                                        <Tag color={selectedInvoice.status === 'paid' ? 'emerald' : 'warning'} className="rounded-lg border-none font-bold">
                                            {selectedInvoice.status === 'paid' ? 'Đã thanh toán' : 'Đang nợ'}
                                        </Tag>
                                    </div>
                                </div>
                            </div>
                            <Button icon={<PrinterOutlined />} className="rounded-2xl h-11 font-bold border-gray-100" />
                        </div>

                        <div className="bg-gray-50 rounded-[32px] p-8 mb-6">
                            <Row gutter={[24, 24]}>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Khách hàng</Text>
                                        <Text className="text-base font-black text-gray-800 flex items-center gap-2">
                                            <UserOutlined className="text-indigo-600" /> 
                                            {users.find(u => u._id === (selectedInvoice.userId?._id || selectedInvoice.userId))?.name}
                                        </Text>
                                    </Space>
                                </Col>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phòng</Text>
                                        <Text className="text-base font-black text-gray-800 flex items-center gap-2">
                                            <HomeOutlined className="text-indigo-600" /> 
                                            Phòng {rooms.find(r => r._id === (selectedInvoice.roomId?._id || selectedInvoice.roomId))?.roomNumber}
                                        </Text>
                                    </Space>
                                </Col>
                                <Divider className="my-1 border-gray-200" />
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ngày lập hóa đơn</Text>
                                        <Text className="text-sm font-bold text-gray-700">{dayjs(selectedInvoice.createdAt).format('DD/MM/YYYY HH:mm')}</Text>
                                    </Space>
                                </Col>
                                <Col span={12}>
                                    <Space direction="vertical" size={2}>
                                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Trạng thái</Text>
                                        <div className="flex items-center gap-1">
                                            {selectedInvoice.status === 'paid' ? <CheckCircleOutlined className="text-emerald-500" /> : <ClockCircleOutlined className="text-amber-500" />}
                                            <Text className="text-sm font-bold text-gray-700">{selectedInvoice.status === 'paid' ? 'Đã tất toán' : 'Chưa tất toán'}</Text>
                                        </div>
                                    </Space>
                                </Col>
                            </Row>
                        </div>

                        {/* Breakdown Section */}
                        <Card className="rounded-[32px] border-none shadow-sm mb-6 bg-white overflow-hidden" bodyStyle={{ padding: '24px' }}>
                            <Title level={5} className="mb-4 font-bold text-gray-800 uppercase text-[10px] tracking-widest text-center border-b pb-2">Chi tiết bảng kê</Title>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-xs">
                                    <Text className="text-gray-400">Tiền phòng</Text>
                                    <Text className="font-bold">{selectedInvoice.roomPrice?.toLocaleString()}đ</Text>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <Text className="text-gray-400">Tiền điện</Text>
                                    <Text className="font-bold text-amber-600">{selectedInvoice.electricityCost?.toLocaleString()}đ</Text>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <Text className="text-gray-400">Tiền nước</Text>
                                    <Text className="font-bold text-blue-500">{selectedInvoice.waterCost?.toLocaleString()}đ</Text>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <Text className="text-gray-400">Tiền gửi xe</Text>
                                    <Text className="font-bold text-gray-600">{selectedInvoice.parkingCost?.toLocaleString()}đ</Text>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <Text className="text-gray-400">Phí dịch vụ (WiFi, Rác...)</Text>
                                    <Text className="font-bold text-indigo-600">{selectedInvoice.serviceCost?.toLocaleString()}đ</Text>
                                </div>
                            </div>
                        </Card>

                        <div className="h-full bg-indigo-600 rounded-[32px] p-8 text-white relative overflow-hidden group">
                            <DollarCircleOutlined className="absolute -right-6 -bottom-6 text-9xl opacity-10" />
                            <Space direction="vertical" size="large" className="relative z-10 w-full">
                                <div>
                                    <Text className="text-white/60 text-[10px] font-bold uppercase tracking-widest block mb-1">Tổng cộng cần thanh toán</Text>
                                    <Title level={2} className="m-0 text-white font-black">{selectedInvoice.price?.toLocaleString()}đ</Title>
                                </div>
                            </Space>
                            <Button className="w-full mt-10 bg-white/10 border-none text-white font-bold h-12 rounded-2xl hover:bg-white/20">Tải tệp PDF hóa đơn</Button>
                        </div>

                        <div className="mt-8 flex justify-end">
                            <Button onClick={() => setIsDetailModalOpen(false)} className="rounded-2xl h-11 px-8 font-bold border-none text-gray-400">Đóng</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default InvoicePage;
