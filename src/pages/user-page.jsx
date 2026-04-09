import React, { useState } from 'react';
import { Row, Col, Tag, Button, Typography, Card, Input, Space, Modal, Form, Select, notification, Avatar, Badge, Dropdown } from 'antd';
import {
    PlusOutlined,
    SearchOutlined,
    UserOutlined,
    ReloadOutlined,
    MailOutlined,
    LockOutlined,
    SafetyCertificateOutlined,
    MoreOutlined,
    EditOutlined,
    DeleteOutlined,
    CheckCircleOutlined,
    EyeOutlined,
    CalendarOutlined,
    InfoCircleOutlined
} from '@ant-design/icons';
import useUser from '../hooks/use-user';
import authApi from '../apis/auth-api';

const { Title, Text } = Typography;

const UserPage = () => {
    const { users, loading, refresh } = useUser();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editingUser, setEditingUser] = useState(null);
    const [form] = Form.useForm();
    const [submitting, setSubmitting] = useState(false);

    const onFinish = async (values) => {
        setSubmitting(true);
        try {
            if (editingUser) {
                await authApi.updateUser(editingUser._id, values);
                notification.success({
                    message: 'Thành công',
                    description: 'Cập nhật thông tin thành viên thành công.',
                    placement: 'topRight'
                });
            } else {
                await authApi.register(values);
                notification.success({
                    message: 'Thành công',
                    description: 'Đã thêm người dùng mới vào hệ thống.',
                    placement: 'topRight'
                });
            }
            setIsModalOpen(false);
            form.resetFields();
            refresh();
        } catch (error) {
            notification.error({
                message: 'Thất bại',
                description: error.toString(),
                placement: 'topRight'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        form.setFieldsValue({
            ...user,
            password: ''
        });
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setEditingUser(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        Modal.confirm({
            title: 'Bạn có chắc chắn muốn xóa thành viên này?',
            content: 'Hành động này không thể hoàn tác.',
            okText: 'Xóa',
            okType: 'danger',
            cancelText: 'Hủy',
            onOk: async () => {
                try {
                    await authApi.deleteUser(id);
                    notification.success({ message: 'Thành công', description: 'Đã xóa người dùng thành công.' });
                    refresh();
                } catch (error) {
                    notification.error({ message: 'Thất bại', description: 'Không thể xóa người dùng.' });
                }
            }
        });
    };

    const handleActivate = async (id) => {
        try {
            await authApi.activateUser(id);
            notification.success({
                message: 'Thành công',
                description: 'Đã kích hoạt tài khoản thành công.',
                placement: 'topRight'
            });
            refresh();
        } catch (error) {
            notification.error({
                message: 'Thất bại',
                description: 'Lỗi kích hoạt tài khoản.',
                placement: 'topRight'
            });
        }
    };

    const handleViewDetail = (user) => {
        setSelectedUser(user);
        setIsDetailModalOpen(true);
    };

    const getRoleTag = (role) => {
        let color = 'blue';
        if (role === 'admin') color = 'volcano';
        if (role === 'manager') color = 'purple';
        return (
            <Tag color={color} bordered={false} className="rounded-full px-3 font-bold text-[10px] uppercase m-0">
                {role || 'user'}
            </Tag>
        );
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-start mb-10">
                <div>
                    <Title level={2} className="m-0 font-extrabold text-gray-900 tracking-tight">Thành viên hệ thống</Title>
                    <Text type="secondary" className="text-base">Quản lý đội ngũ vận hành và phân quyền truy cập STAYHUB.</Text>
                </div>
                <Space size="middle">
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={refresh}
                        className="rounded-xl h-11 px-6 font-medium border-gray-200"
                    >
                        Tải lại
                    </Button>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAdd}
                        className="bg-indigo-600 rounded-xl h-11 px-6 font-bold shadow-lg shadow-indigo-100 border-none"
                    >
                        Thêm thành viên
                    </Button>
                </Space>
            </div>

            <div className="mb-8 flex justify-between items-center bg-white p-4 rounded-3xl shadow-sm">
                <Input
                    placeholder="Tìm kiếm theo tên, email hoặc vai trò..."
                    prefix={<SearchOutlined className="text-gray-400 mr-2" />}
                    className="max-w-md bg-gray-50 border-none rounded-2xl h-11"
                />
                <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-2xl">
                    <Text className="text-indigo-600 font-bold text-sm">{users.length} Thành viên</Text>
                </div>
            </div>

            <Row gutter={[24, 24]}>
                {users.map((user) => (
                    <Col xs={24} sm={12} lg={8} xl={6} key={user._id}>
                        <Card
                            hoverable
                            className="rounded-[32px] border-none shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden"
                            bodyStyle={{ padding: '24px' }}
                        >
                            <div className="flex justify-between items-start mb-6">
                                <Badge
                                    dot
                                    color={user.isActive !== false ? "emerald" : "gray"}
                                    offset={[-5, 45]}
                                    status={user.isActive !== false ? "processing" : "default"}
                                >
                                    <Avatar
                                        size={64}
                                        src={user.avatar}
                                        className="bg-indigo-100 text-indigo-600 font-bold border-2 border-white shadow-sm flex items-center justify-center text-2xl"
                                    >
                                        {user.name?.charAt(0)}
                                    </Avatar>
                                </Badge>
                                <Dropdown
                                    menu={{
                                        items: [
                                            { key: 'detail', label: 'Xem chi tiết', icon: <EyeOutlined />, onClick: () => handleViewDetail(user) },
                                            { key: 'edit', label: 'Chỉnh sửa', icon: <EditOutlined />, onClick: () => handleEdit(user) },
                                            { key: 'delete', label: 'Vô hiệu hóa', icon: <DeleteOutlined />, danger: true, onClick: () => handleDelete(user._id) },
                                        ]
                                    }}
                                    placement="bottomRight"
                                >
                                    <Button type="text" shape="circle" icon={<MoreOutlined className="text-gray-400" />} />
                                </Dropdown>
                            </div>

                            <div className="mb-6">
                                <Title level={4} className="m-0 font-extrabold text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                                    {user.name}
                                </Title>
                                <div className="flex items-center gap-1 mt-1">
                                    <MailOutlined className="text-[10px] text-gray-300" />
                                    <Text type="secondary" className="text-xs font-medium truncate opacity-70 italic">
                                        {user.email}
                                    </Text>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                                {getRoleTag(user.role)}
                                <div className="flex items-center gap-2">
                                    {user.isActive === false && (
                                        <Button
                                            size="small"
                                            type="primary"
                                            className="bg-emerald-500 border-none text-[10px] h-7 px-3 font-bold rounded-lg shadow-sm shadow-emerald-50"
                                            onClick={() => handleActivate(user._id)}
                                        >
                                            Kích hoạt
                                        </Button>
                                    )}
                                    <div className="flex items-center gap-1.5 opacity-60">
                                        <CheckCircleOutlined className={user.isActive !== false ? "text-emerald-500" : "text-gray-400"} />
                                        <Text className="text-[10px] font-bold uppercase tracking-wider">
                                            {user.isActive !== false ? 'Active' : 'Chờ duyệt'}
                                        </Text>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Modal
                title={<div className="text-xl font-bold pb-2 border-b border-gray-50">{editingUser ? 'Chỉnh sửa thành viên' : 'Thêm thành viên mới'}</div>}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={480}
                centered
                className="rounded-3xl overflow-hidden"
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    className="mt-6"
                >
                    <Form.Item
                        name="name"
                        label={<span className="font-bold text-gray-600">Họ và tên</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
                    >
                        <Input prefix={<UserOutlined className="text-gray-400" />} placeholder="Nguyễn Văn A" className="rounded-2xl h-11" />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        label={<span className="font-bold text-gray-600">Email công việc</span>}
                        rules={[{ required: true, type: 'email', message: 'Vui lòng nhập email hợp lệ' }]}
                    >
                        <Input prefix={<MailOutlined className="text-gray-400" />} placeholder="email@company.com" className="rounded-2xl h-11" />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label={<span className="font-bold text-gray-600">{editingUser ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu khởi tạo'}</span>}
                        rules={[{ required: !editingUser, message: 'Vui lòng nhập mật khẩu' }]}
                    >
                        <Input.Password prefix={<LockOutlined className="text-gray-400" />} placeholder="••••••••" className="rounded-2xl h-11" />
                    </Form.Item>

                    <Form.Item
                        name="role"
                        label={<span className="font-bold text-gray-600">Vai trò / Quyền hạn</span>}
                        initialValue="manager"
                    >
                        <Select className="rounded-2xl h-11 overflow-hidden" suffixIcon={<SafetyCertificateOutlined className="text-indigo-400" />}>
                            <Select.Option value="admin">Quản trị viên (Admin)</Select.Option>
                            <Select.Option value="manager">Quản lý (Manager)</Select.Option>
                            <Select.Option value="user">Khách thuê</Select.Option>
                        </Select>
                    </Form.Item>

                    <div className="flex gap-3 justify-end mt-8">
                        <Button onClick={() => setIsModalOpen(false)} className="rounded-2xl h-11 px-6 font-medium border-gray-100">Hủy bỏ</Button>
                        <Button type="primary" htmlType="submit" loading={submitting} className="bg-indigo-600 border-none shadow-md rounded-2xl h-11 px-8 font-bold">Lưu thông tin</Button>
                    </div>
                </Form>
            </Modal>

            {/* Detail Modal */}
            <Modal
                title={<div className="text-xl font-bold pb-2 border-b border-gray-50">Chi tiết thành viên</div>}
                open={isDetailModalOpen}
                onCancel={() => setIsDetailModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setIsDetailModalOpen(false)} className="rounded-xl px-6">
                        Đóng
                    </Button>
                ]}
                width={550}
                centered
                className="rounded-3xl overflow-hidden"
            >
                {selectedUser && (
                    <div className="py-6">
                        <div className="flex flex-col items-center mb-8">
                            <Badge
                                color={selectedUser.isActive !== false ? "emerald" : "gray"}
                                status={selectedUser.isActive !== false ? "processing" : "default"}
                                offset={[-10, 80]}
                            >
                                <Avatar size={100} src={selectedUser.avatar} className="bg-indigo-100 text-indigo-600 font-bold border-4 border-white shadow-md text-4xl">
                                    {selectedUser.name?.charAt(0)}
                                </Avatar>
                            </Badge>
                            <Title level={3} className="mt-4 mb-1 font-extrabold">{selectedUser.name}</Title>
                            {getRoleTag(selectedUser.role)}
                        </div>

                        <div className="space-y-4">
                            <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-4">
                                <div className="bg-white p-2 rounded-xl shadow-sm">
                                    <MailOutlined className="text-indigo-500 text-lg" />
                                </div>
                                <div>
                                    <Text type="secondary" className="text-xs block">Địa chỉ Email</Text>
                                    <Text className="font-bold">{selectedUser.email}</Text>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-4">
                                <div className="bg-white p-2 rounded-xl shadow-sm">
                                    <CalendarOutlined className="text-indigo-500 text-lg" />
                                </div>
                                <div>
                                    <Text type="secondary" className="text-xs block">Ngày tham gia</Text>
                                    <Text className="font-bold text-gray-700">
                                        {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString('vi-VN', {
                                            year: 'numeric', month: 'long', day: 'numeric'
                                        }) : 'N/A'}
                                    </Text>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-4">
                                <div className="bg-white p-2 rounded-xl shadow-sm">
                                    <InfoCircleOutlined className="text-indigo-500 text-lg" />
                                </div>
                                <div>
                                    <Text type="secondary" className="text-xs block">Trạng thái hệ thống</Text>
                                    <Tag color={selectedUser.isActive !== false ? 'success' : 'default'} className="rounded-lg font-bold">
                                        {selectedUser.isActive !== false ? 'ĐANG HOẠT ĐỘNG' : 'CHỜ KÍCH HOẠT'}
                                    </Tag>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default UserPage;
