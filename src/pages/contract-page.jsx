import React, { useState } from 'react';
import {
    Table, Tag, Button, Typography, Card, Input, Space, Row, Col,
    Modal, Form, InputNumber, DatePicker, Select, notification,
    Tooltip, Breadcrumb, Popconfirm, Divider, Badge
} from 'antd';
import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    ReloadOutlined,
    FileTextOutlined,
    CalendarOutlined,
    UserOutlined,
    HomeOutlined,
    DollarCircleOutlined,
    InfoCircleOutlined,
    PrinterOutlined
} from '@ant-design/icons';
import useContract from '../hooks/use-contract';
import useRoom from '../hooks/use-room';
import useTenant from '../hooks/use-tenant';
import dayjs from 'dayjs';
import useUser from '../hooks/use-user';
import contractApi from '../apis/contract-api';
import settingApi from '../apis/setting-api';
import { useEffect } from 'react';

const { Title, Text } = Typography;

const ContractPage = () => {
    const { contracts, loading, refresh } = useContract();
    const { rooms } = useRoom();
    const { tenants } = useTenant();
    const { users } = useUser();

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [form] = Form.useForm();
    const [submitting, setSubmitting] = useState(false);
    const [extraServices, setExtraServices] = useState([]);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await settingApi.get();
                if (res.data?.extraSetting) setExtraServices(res.data.extraSetting);
            } catch (error) {
                console.error("Error fetching settings:", error);
            }
        };
        fetchSettings();
    }, []);

    const handleOpenForm = (contract = null) => {
        if (contract) {
            setEditingId(contract._id);
            form.setFieldsValue({
                ...contract,
                startDate: dayjs(contract.startDate),
                endDate: dayjs(contract.endDate),
            });
        } else {
            setEditingId(null);
            form.resetFields();
        }
        setIsFormModalOpen(true);
    };

    const handleViewDetail = (contract) => {
        setSelectedContract(contract);
        setIsDetailModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await contractApi.delete(id);
            notification.success({ message: 'Thành công', description: 'Đã hủy hợp đồng thành công.' });
            refresh();
        } catch (error) {
            notification.error({ message: 'Lỗi', description: error.message });
        }
    };

    const onFinish = async (values) => {
        setSubmitting(true);
        try {
            if (editingId) {
                await contractApi.update(editingId, values);
                notification.success({ message: 'Thành công', description: 'Đã cập nhật hợp đồng.' });
            } else {
                await contractApi.create(values);
                notification.success({ message: 'Thành công', description: 'Đã tạo hợp đồng mới.' });
            }
            setIsFormModalOpen(false);
            refresh();
        } catch (error) {
            notification.error({ message: 'Lỗi', description: error.message });
        } finally {
            setSubmitting(false);
        }
    };

    const handleRoomChange = (roomId) => {
        const room = rooms.find(r => r._id === roomId);
        if (room) {
            form.setFieldsValue({
                price: room.price,
                deposit: room.price * 1,
            });
        }
    };

    const columns = [
        {
            title: 'HỢP ĐỒNG / PHÒNG',
            key: 'info',
            render: (_, record) => {
                const room = rooms.find(r => r._id === record.roomId);
                return (
                    <Space size="middle">
                        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                            <FileTextOutlined className="text-indigo-600" />
                        </div>
                        <div className="flex flex-col">
                            <Text className="font-bold text-gray-800">
                                Phòng {room?.roomNumber || '...'}
                            </Text>
                            <Text className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">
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
                const user = users.find(t => t._id === record.userId);
                console.log(user);
                return (
                    <Space>
                        <UserOutlined className="text-gray-300" />
                        <Text className="font-medium text-gray-700">{user?.name || 'Chưa rõ'}</Text>
                    </Space>
                );
            }
        },
        {
            title: 'THỜI HẠN',
            key: 'duration',
            render: (_, record) => (
                <div className="flex flex-col">
                    <Text className="text-xs font-bold text-gray-600">
                        {dayjs(record.startDate).format('DD/MM/YYYY')}
                    </Text>
                    <div className="flex items-center gap-1">
                        <CalendarOutlined className="text-[10px] text-gray-300" />
                        <Text className="text-[10px] text-gray-400">Đến {dayjs(record.endDate).format('DD/MM/YYYY')}</Text>
                    </div>
                </div>
            )
        },
        {
            title: 'TIỀN THUÊ',
            dataIndex: 'price',
            render: (price) => <Text className="font-bold text-indigo-600">{price?.toLocaleString()}đ</Text>
        },
        {
            title: 'TRẠNG THÁI',
            dataIndex: 'status',
            render: (status) => (
                <Tag color={status === 'active' ? 'green' : 'gray'} bordered={false} className="rounded-full px-3 font-bold text-[10px] uppercase">
                    {status === 'active' ? 'Hiệu lực' : 'Đã hủy'}
                </Tag>
            )
        },
        {
            title: 'THAO TÁC',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <Space size="small">
                    <Tooltip title="Chi tiết">
                        <Button type="text" shape="circle" icon={<InfoCircleOutlined className="text-gray-400" />} onClick={() => handleViewDetail(record)} />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button type="text" shape="circle" icon={<EditOutlined className="text-indigo-400" />} onClick={() => handleOpenForm(record)} />
                    </Tooltip>
                    <Popconfirm
                        title="Kết thúc hợp đồng?"
                        description="Hành động này sẽ chuyển trạng thái hợp đồng thành Inactive."
                        onConfirm={() => handleDelete(record._id)}
                        okText="Tạm dừng"
                        cancelText="Hủy"
                    >
                        <Button type="text" shape="circle" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <div className="p-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <Breadcrumb
                        className="mb-2"
                        items={[{ title: 'Hệ thống' }, { title: 'Quản lý hợp đồng' }]}
                    />
                    <Title level={2} className="m-0 font-extrabold text-gray-900 tracking-tight">Hợp đồng thuê phòng</Title>
                    <Text type="secondary" className="text-gray-400">Danh mục hợp đồng pháp lý giữa chủ nhà và khách thuê.</Text>
                </div>
                <Space>
                    <Button icon={<ReloadOutlined />} onClick={refresh} className="rounded-xl h-11">Làm mới</Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => handleOpenForm()}
                        className="bg-indigo-600 rounded-xl h-11 px-6 font-bold border-none"
                    >
                        Tạo hợp đồng
                    </Button>
                </Space>
            </div>

            <Row gutter={[24, 24]} className="mb-8">
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm">
                        <Space direction="vertical" size={0}>
                            <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Tổng hợp đồng</Text>
                            <Title level={2} className="m-0 font-black text-indigo-600">{contracts.length}</Title>
                        </Space>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm">
                        <Space direction="vertical" size={0}>
                            <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Đang hiệu lực</Text>
                            <Title level={2} className="m-0 font-black text-emerald-500">
                                {contracts.filter(c => c.status === 'active').length}
                            </Title>
                        </Space>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm">
                        <Space direction="vertical" size={0}>
                            <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Sắp hết hạn (30d)</Text>
                            <Title level={2} className="m-0 font-black text-amber-500">0</Title>
                        </Space>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card className="rounded-[32px] border-none shadow-sm bg-indigo-600 text-white group overflow-hidden relative">
                        <FileTextOutlined className="absolute -right-4 -bottom-4 text-6xl opacity-10 group-hover:scale-110 transition-transform" />
                        <Title level={4} className="m-0 text-white font-black">STAYHUB Legal</Title>
                        <Text className="text-white/60 text-xs">Pháp lý & Chứng từ</Text>
                    </Card>
                </Col>
            </Row>

            <Card className="rounded-[40px] border-none shadow-sm overflow-hidden">
                <div className="p-6 flex justify-between items-center bg-white">
                    <Input
                        placeholder="Tìm theo ID, khách thuê hoặc số phòng..."
                        prefix={<SearchOutlined className="text-gray-400 mr-2" />}
                        className="max-w-md bg-gray-50 border-none rounded-2xl h-12"
                    />
                    <div className="flex gap-2">
                        <Badge status="processing" text="Active" />
                        <Badge status="default" text="Inactive" className="ml-4" />
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={contracts}
                    loading={loading}
                    rowKey="_id"
                    pagination={{ pageSize: 10 }}
                    className="custom-table"
                />
            </Card>

            {/* Modal Form (Create/Edit) */}
            <Modal
                title={<Title level={4} className="m-0 font-bold">{editingId ? 'Cập nhật hợp đồng' : 'Tạo hợp đồng mới'}</Title>}
                open={isFormModalOpen}
                onCancel={() => setIsFormModalOpen(false)}
                footer={null}
                width={600}
                centered
                className="rounded-3xl overflow-hidden"
            >
                <Form form={form} layout="vertical" onFinish={onFinish} className="mt-6">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="roomId" label="Chọn phòng" rules={[{ required: true }]}>
                                <Select placeholder="Chọn số phòng" className="rounded-xl h-10" onChange={handleRoomChange}>
                                    {/* lọc ra các phòng chưa thuê */}
                                    {rooms.filter(r => r.status === 'empty').map(r => <Select.Option key={r._id} value={r._id}>Phòng {r.roomNumber}</Select.Option>)}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="userId" label="Khách thuê" rules={[{ required: true }]}>
                                <Select placeholder="Chọn khách thuê" className="rounded-xl h-10">
                                    {users.map(t => {
                                        return <Select.Option key={t._id} value={t._id}>{t.name}</Select.Option>
                                    }
                                    )}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="startDate" label="Ngày bắt đầu" rules={[{ required: true }]}>
                                <DatePicker className="w-full rounded-xl h-10" format="DD/MM/YYYY" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="endDate" label="Ngày kết thúc" rules={[{ required: true }]}>
                                <DatePicker className="w-full rounded-xl h-10" format="DD/MM/YYYY" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="actualOccupants" label="Số người thực tế" initialValue={1}>
                                <InputNumber min={1} className="w-full rounded-xl h-10" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="vehicleCount" label="Số lượng xe thực tế" initialValue={0}>
                                <InputNumber min={0} className="w-full rounded-xl h-10" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="services" label="Dịch vụ sử dụng (Có tính phí)">
                        <Select mode="multiple" placeholder="Chọn các dịch vụ đi kèm" className="rounded-xl h-10">
                            {extraServices.map(s => <Select.Option key={s.name} value={s.name}>{s.name} ({s.defaultPrice.toLocaleString()}đ/{s.unit})</Select.Option>)}
                        </Select>
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="price" label="Giá thuê (VND)" rules={[{ required: true }]}>
                                <InputNumber className="w-full rounded-xl h-10" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={v => v.replace(/\$\s?|(,*)/g, '')} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="deposit" label="Tiền cọc (VND)" rules={[{ required: true }]}>
                                <InputNumber className="w-full rounded-xl h-10" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={v => v.replace(/\$\s?|(,*)/g, '')} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <div className="flex gap-3 justify-end mt-8">
                        <Button onClick={() => setIsFormModalOpen(false)} className="rounded-2xl h-11 px-6 font-medium">Hủy bỏ</Button>
                        <Button type="primary" htmlType="submit" loading={submitting} className="bg-indigo-600 border-none rounded-2xl h-11 px-10 font-bold">
                            {editingId ? 'Cập nhật' : 'Tạo hợp đồng'}
                        </Button>
                    </div>
                </Form>
            </Modal>

            {/* Modal Detail */}
            <Modal
                title={null}
                open={isDetailModalOpen}
                onCancel={() => setIsDetailModalOpen(false)}
                footer={null}
                width={800}
                centered
                className="rounded-[40px] overflow-hidden"
            >
                {selectedContract && (
                    <div className="p-6">
                        <div className="flex justify-between items-start mb-10">
                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 bg-indigo-600 rounded-[32px] flex items-center justify-center shadow-2xl shadow-indigo-200">
                                    <FileTextOutlined className="text-4xl text-white" />
                                </div>
                                <div>
                                    <Title level={1} className="m-0 font-black text-gray-900 tracking-tight">Chi tiết hợp đồng</Title>
                                    <div className="flex items-center gap-3 mt-1">
                                        <Text className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">#{selectedContract._id?.slice(-8)}</Text>
                                        <Tag color={selectedContract.status === 'active' ? 'green' : 'gray'} bordered={false} className="rounded-lg font-bold">
                                            {selectedContract.status === 'active' ? 'Đang hiệu lực' : 'Đã hủy'}
                                        </Tag>
                                    </div>
                                </div>
                            </div>
                            <Space>
                                <Button icon={<PrinterOutlined />} className="rounded-2xl h-11 font-bold border-gray-200">In hợp đồng</Button>
                            </Space>
                        </div>

                        <Row gutter={24}>
                            <Col span={16}>
                                <div className="p-8 bg-gray-50 rounded-[40px]">
                                    <Row gutter={[24, 24]}>
                                        <Col span={12}>
                                            <Space direction="vertical" size={2}>
                                                <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phòng thuê</Text>
                                                <Text className="text-lg font-black text-gray-800 flex items-center gap-2">
                                                    <HomeOutlined className="text-indigo-600" />
                                                    Phòng {rooms.find(r => r._id === selectedContract.roomId)?.roomNumber}
                                                </Text>
                                            </Space>
                                        </Col>
                                        <Col span={12}>
                                            <Space direction="vertical" size={2}>
                                                <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Khách thuê</Text>
                                                <Text className="text-lg font-black text-gray-800 flex items-center gap-2">
                                                    <UserOutlined className="text-indigo-600" />
                                                    {users.find(t => t._id === selectedContract.userId)?.name}
                                                </Text>
                                            </Space>
                                        </Col>
                                        <Divider className="my-2 border-gray-200" />
                                        <Col span={12}>
                                            <Space direction="vertical" size={2}>
                                                <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sức chứa thực tế</Text>
                                                <Text className="text-base font-bold text-gray-700">{selectedContract.actualOccupants || 1} khách - {selectedContract.vehicleCount || 0} xe</Text>
                                            </Space>
                                        </Col>
                                        <Divider className="my-1 border-gray-100" />
                                        <Col span={24}>
                                            <Space direction="vertical" size={2}>
                                                <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dịch vụ đã chọn</Text>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {selectedContract.services?.map(s => (
                                                        <Tag key={s} color="indigo" className="border-none rounded font-bold uppercase text-[9px]">
                                                            {s}
                                                        </Tag>
                                                    ))}
                                                    {(!selectedContract.services || selectedContract.services.length === 0) && <Text className="text-gray-300 italic text-xs">Không có dịch vụ đi kèm</Text>}
                                                </div>
                                            </Space>
                                        </Col>
                                    </Row>
                                </div>
                            </Col>
                            <Col span={8}>
                                <div className="h-full bg-indigo-600 rounded-[40px] p-8 text-white relative overflow-hidden group">
                                    <DollarCircleOutlined className="absolute -right-6 -bottom-6 text-9xl opacity-10" />
                                    <Space direction="vertical" size="large" className="relative z-10 w-full">
                                        <div>
                                            <Text className="text-white/60 text-[10px] font-bold uppercase tracking-widest block mb-1">Giá thuê / Tháng</Text>
                                            <Title level={2} className="m-0 text-white font-black">{selectedContract.price?.toLocaleString()}đ</Title>
                                        </div>
                                        <div>
                                            <Text className="text-white/60 text-[10px] font-bold uppercase tracking-widest block mb-1">Tiền cọc bàn giao</Text>
                                            <Title level={3} className="m-0 text-white font-black">{selectedContract.deposit?.toLocaleString()}đ</Title>
                                        </div>
                                    </Space>
                                    <Button className="w-full mt-12 bg-white/10 border-none text-white font-bold h-12 rounded-2xl hover:bg-white/20">Lịch sử thu tiền</Button>
                                </div>
                            </Col>
                        </Row>

                        <div className="mt-10 flex justify-end gap-3">
                            <Button onClick={() => setIsDetailModalOpen(false)} className="rounded-2xl h-11 px-8 font-bold border-gray-100">Đóng cửa sổ</Button>
                            <Button type="primary" onClick={() => { setIsDetailModalOpen(false); handleOpenForm(selectedContract); }} className="bg-indigo-600 rounded-2xl h-11 px-10 font-bold border-none">Điều chỉnh hợp đồng</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default ContractPage;
