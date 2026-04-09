import React, { useState } from 'react';
import { Table, Tag, Button, Typography, Card, Input, Space, Tooltip, Breadcrumb, Avatar, Modal, Form, notification, Divider } from 'antd';
import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    PhoneOutlined,
    ReloadOutlined,
    IdcardOutlined,
    UserOutlined
} from '@ant-design/icons';
import useTenant from '../hooks/use-tenant';
import dayjs from 'dayjs';
import tenantApi from '../apis/tenant-api';
import {
    MailOutlined,
    HomeOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const TenantPage = () => {
    const { tenants, loading, refresh } = useTenant();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [submitting, setSubmitting] = useState(false);

    const onFinish = async (values) => {
        setSubmitting(true);
        try {
            await tenantApi.create(values);
            notification.success({
                message: 'Thành công',
                description: 'Đã thêm khách thuê mới vào hệ thống.',
                placement: 'topRight'
            });
            setIsModalOpen(false);
            form.resetFields();
            refresh();
        } catch (error) {
            notification.error({
                message: 'Thất bại',
                description: 'Lỗi khi tạo khách thuê mới.',
                placement: 'topRight'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const columns = [
        {
            title: 'KHÁCH THUÊ',
            key: 'fullName',
            render: (_, record) => (
                <Space size="middle">
                    <Avatar size={40} className="bg-indigo-100 text-indigo-600 font-bold border-none">
                        {record.fullName?.charAt(0)}
                    </Avatar>
                    <div className="flex flex-col">
                        <Text className="font-bold text-gray-800">{record.fullName}</Text>
                        <Text className="text-[11px] text-gray-400 uppercase font-medium">ID: {record._id?.slice(-6)}</Text>
                    </div>
                </Space>
            ),
        },
        {
            title: 'LIÊN HỆ',
            dataIndex: 'phone',
            key: 'phone',
            render: (phone, record) => (
                <Space direction="vertical" size={0}>
                    <div className="flex items-center text-gray-600">
                        <PhoneOutlined className="mr-2 text-xs opacity-60" />
                        <Text className="text-sm font-medium">{phone}</Text>
                    </div>
                    <div className="flex items-center text-gray-400">
                        <IdcardOutlined className="mr-2 text-xs opacity-60" />
                        <Text className="text-[10px]">{record?.idCard || 'N/A'}</Text>
                    </div>
                </Space>
            ),
        },
        {
            title: 'NGÀY BẮT ĐẦU',
            dataIndex: 'startDate',
            key: 'startDate',
            render: (date) => <Text className="text-gray-600 font-medium">{date ? dayjs(date).format('DD/MM/YYYY') : '-'}</Text>,
        },
        {
            title: 'TIỀN CỌC',
            dataIndex: 'deposit',
            key: 'deposit',
            render: (amount) => <Text className="font-bold text-amber-600">{amount?.toLocaleString()}đ</Text>,
        },
        {
            title: 'TRẠNG THÁI',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (isActive) => (
                <Tag color={isActive ? 'green' : 'red'} bordered={false} className="rounded-full px-3 font-bold text-[10px] uppercase">
                    {isActive ? 'Đang ở' : 'Đã rời đi'}
                </Tag>
            ),
        },
        {
            title: 'THAO TÁC',
            key: 'action',
            width: 120,
            render: () => (
                <Space size="small">
                    <Tooltip title="Chỉnh sửa">
                        <Button type="text" shape="circle" icon={<EditOutlined className="text-indigo-600" />} />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Button type="text" shape="circle" danger icon={<DeleteOutlined />} />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <div className="p-8">
            {/* Header section */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <Breadcrumb
                        className="mb-2"
                        items={[
                            { title: 'Hệ thống' },
                            { title: 'Khách thuê' },
                        ]}
                    />
                    <Title level={2} className="m-0 font-extrabold text-gray-900 tracking-tight">Quản lý khách thuê</Title>
                    <Text type="secondary">Danh sách chi tiết khách hàng đang lưu trú tại các phòng.</Text>
                </div>
                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={refresh}
                        className="rounded-xl h-12 px-6 font-medium border-gray-200"
                    >
                        Tải lại
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => setIsModalOpen(true)}
                        className="bg-indigo-600 rounded-xl h-12 px-6 font-bold shadow-lg shadow-indigo-100 border-none"
                    >
                        Thêm khách mới
                    </Button>
                </Space>
            </div>

            {/* Content Section */}
            <Card className="rounded-3xl border-none shadow-sm overflow-hidden">
                <div className="mb-6 flex justify-between items-center">
                    <Input
                        placeholder="Tìm kiếm khách hàng (tên, số điện thoại, CCCD)..."
                        prefix={<SearchOutlined className="text-gray-400 mr-2" />}
                        className="max-w-md bg-gray-50 border-none rounded-2xl h-11"
                    />
                    <div className="flex items-center gap-4">
                        <div className="flex -space-x-2">
                            {tenants.slice(0, 3).map((t, idx) => (
                                <Avatar key={idx} size="small" className="border-2 border-white bg-indigo-500">{t.fullName?.charAt(0)}</Avatar>
                            ))}
                            {tenants.length > 3 && <Avatar size="small" className="border-2 border-white bg-gray-200 text-gray-500 text-[10px]">+{tenants.length - 3}</Avatar>}
                        </div>
                        <Text type="secondary" className="text-xs font-bold uppercase tracking-wider">Tổng cộng: {tenants.length}</Text>
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={tenants}
                    loading={loading}
                    rowKey="_id"
                    pagination={{
                        pageSize: 10,
                        showTotal: (total) => `Hiển thị ${total} khách hàng`
                    }}
                    className="custom-table"
                />
            </Card>

            {/* Create Tenant Modal */}
            <Modal
                title={<div className="text-xl font-extrabold pb-2 border-b border-gray-50">Thêm khách thuê mới</div>}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={550}
                centered
                className="rounded-3xl overflow-hidden"
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    className="mt-6"
                >
                    <Title level={5} className="mb-4 text-indigo-600">Thông tin cơ bản</Title>
                    <div className="grid grid-cols-2 gap-4">
                        <Form.Item
                            name="fullName"
                            label={<span className="font-bold text-gray-600">Họ và tên</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
                        >
                            <Input prefix={<UserOutlined className="text-gray-400" />} placeholder="Nguyễn Văn A" className="rounded-xl h-11" />
                        </Form.Item>

                        <Form.Item
                            name="phone"
                            label={<span className="font-bold text-gray-600">Số điện thoại</span>}
                            rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
                        >
                            <Input prefix={<PhoneOutlined className="text-gray-400" />} placeholder="09xx xxx xxx" className="rounded-xl h-11" />
                        </Form.Item>
                    </div>

                    <Form.Item
                        name="email"
                        label={<span className="font-bold text-gray-600">Địa chỉ Email</span>}
                        rules={[{ type: 'email', message: 'Email không hợp lệ' }]}
                    >
                        <Input prefix={<MailOutlined className="text-gray-400" />} placeholder="email@gmail.com" className="rounded-xl h-11" />
                    </Form.Item>

                    <Divider className="my-6" />
                    <Title level={5} className="mb-4 text-indigo-600">Thông tin định danh & Cư trú</Title>

                    <Form.Item
                        name="idCard"
                        label={<span className="font-bold text-gray-600">Số CMND / CCCD</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập số CCCD' }]}
                    >
                        <Input prefix={<IdcardOutlined className="text-gray-400" />} placeholder="12 chữ số" className="rounded-xl h-11" />
                    </Form.Item>

                    <Form.Item
                        name="address"
                        label={<span className="font-bold text-gray-600">Địa chỉ thường trú</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                    >
                        <Input prefix={<HomeOutlined className="text-gray-400" />} placeholder="Xã/Huyện/Tỉnh..." className="rounded-xl h-11" />
                    </Form.Item>

                    <div className="flex gap-3 justify-end mt-8 border-t pt-6">
                        <Button
                            onClick={() => setIsModalOpen(false)}
                            className="rounded-xl h-11 px-6 font-medium border-gray-100"
                        >
                            Hủy bỏ
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={submitting}
                            className="bg-indigo-600 border-none shadow-md rounded-xl h-11 px-8 font-bold"
                        >
                            Lưu khách thuê
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default TenantPage;
