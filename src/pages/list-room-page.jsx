import React, { useState } from 'react';
import { Row, Col, Tag, Button, Typography, Card, Input, Space, Tooltip, Breadcrumb, Modal, Form, InputNumber, Select, notification } from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  ReloadOutlined,
  DollarCircleOutlined,
  UserOutlined,
  HomeOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import useRoom from '../hooks/use-room';
import useContract from '../hooks/use-contract';
import useUser from '../hooks/use-user';
import roomApi from '../apis/room-api';
import settingApi from '../apis/setting-api';
import { useEffect } from 'react';

const { Title, Text } = Typography;

const RoomListPage = () => {
    const { rooms, loading, refresh } = useRoom({ isAvailable: 'all' });
    const { contracts = [] } = useContract();
    const { users = [] } = useUser();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [form] = Form.useForm();
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [amenities, setAmenities] = useState([]);

    useEffect(() => {
        const fetchAmenities = async () => {
            try {
                const response = await settingApi.get();
                if (response.data?.amenities) {
                    setAmenities(response.data.amenities);
                }
            } catch (error) {
                console.error("Error fetching amenities:", error);
            }
        };
        fetchAmenities();
    }, []);

    const onFinish = async (values) => {
        setSubmitting(true);
        try {
            if (editingId) {
                await roomApi.update(editingId, values);
                notification.success({
                    message: 'Thành công',
                    description: 'Đã cập nhật thông tin phòng thành công.',
                    placement: 'topRight'
                });
            } else {
                await roomApi.create(values);
                notification.success({
                    message: 'Thành công',
                    description: 'Đã thêm phòng mới vào hệ thống.',
                    placement: 'topRight'
                });
            }
            setIsModalOpen(false);
            setEditingId(null);
            form.resetFields();
            refresh();
        } catch (error) {
            notification.error({
                message: 'Lỗi',
                description: error.toString(),
                placement: 'topRight'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleOpenModal = (room = null) => {
        if (room) {
            setEditingId(room._id);
            form.setFieldsValue({
                ...room,
                services: room.services || []
            });
        } else {
            setEditingId(null);
            form.resetFields();
        }
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        Modal.confirm({
            title: 'Xác nhận xóa',
            content: 'Bạn có chắc chắn muốn xóa phòng này? Hành động này không thể hoàn tác.',
            okText: 'Xóa ngay',
            okType: 'danger',
            cancelText: 'Hủy',
            onOk: async () => {
                try {
                    await roomApi.delete(id);
                    notification.success({ message: 'Đã xóa', description: 'Phòng đã được gỡ bỏ khỏi hệ thống.' });
                    refresh();
                } catch (error) {
                    notification.error({ message: 'Lỗi', description: 'Không thể xóa phòng.' });
                }
            }
        });
    };

    const handleViewDetail = (room) => {
        setSelectedRoom(room);
        setIsDetailModalOpen(true);
    };

    const getStatusTag = (isAvailable) => {
        return (
            <Tag color={isAvailable ? 'green' : 'blue'} bordered={false} className="rounded-full px-3 font-bold text-[10px] uppercase m-0">
                {isAvailable ? 'Còn trống' : 'Đang thuê'}
            </Tag>
        );
    };

    return (
        <div className="p-8">
            {/* Header section */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <Breadcrumb 
                        className="mb-2"
                        items={[
                            { title: 'Hệ thống' },
                            { title: 'Quản lý phòng' },
                        ]}
                    />
                    <Title level={2} className="m-0 font-extrabold text-gray-900 tracking-tight text-3xl">Quản lý phòng trọ</Title>
                    <Text type="secondary" className="text-base">Dễ dàng quản lý danh sách phòng, trạng thái và giá thuê.</Text>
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
                        onClick={() => handleOpenModal()}
                        className="bg-indigo-600 rounded-xl h-11 px-6 font-bold shadow-lg shadow-indigo-100 border-none"
                    >
                        Thêm phòng mới
                    </Button>
                </Space>
            </div>

            {/* Filter Section */}
            <div className="mb-10 flex justify-between items-center bg-white p-5 rounded-[32px] shadow-sm">
                <Input 
                    placeholder="Tìm theo số phòng, loại phòng hoặc khách thuê..." 
                    prefix={<SearchOutlined className="text-gray-400 mr-2" />} 
                    className="max-w-md bg-gray-50 border-none rounded-2xl h-12"
                />
                <div className="flex items-center gap-6">
                    <div className="flex flex-col items-end">
                        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tổng quy mô</Text>
                        <Text className="text-lg font-extrabold text-indigo-600">{rooms.length} Phòng</Text>
                    </div>
                </div>
            </div>

            {/* Cards Grid */}
            <Row gutter={[24, 24]}>
                {rooms.map((room) => (
                    <Col xs={24} sm={12} lg={8} xl={6} key={room._id}>
                        <Card 
                            hoverable 
                            className="rounded-[32px] border-none shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden"
                            bodyStyle={{ padding: '24px' }}
                        >
                            <div className="flex justify-between items-start mb-8">
                                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                                    <HomeOutlined className="text-2xl text-indigo-600 group-hover:text-white transition-colors" />
                                </div>
                                {getStatusTag(room.isAvailable)}
                            </div>

                            <div className="mb-6">
                                <Title level={3} className="m-0 font-extrabold text-gray-900 leading-tight">
                                    Phòng {room.roomNumber}
                                </Title>
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {room.services?.slice(0, 2).map((s, idx) => (
                                        <Tag key={idx} className="m-0 text-[9px] bg-gray-100 border-none text-gray-400 font-bold uppercase">{s}</Tag>
                                    ))}
                                    {room.services?.length > 2 && <Text className="text-[9px] text-gray-300">+{room.services.length - 2}</Text>}
                                </div>
                            </div>

                            <div className="space-y-3 mb-8">
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl group-hover:bg-white transition-colors">
                                    <div className="flex items-center gap-2">
                                        <UserOutlined className="text-gray-300" />
                                        <Text className="text-xs text-gray-500 font-medium">Sức chứa:</Text>
                                    </div>
                                    <Text className="text-sm font-bold text-gray-800">{room.maxOccupants || 1} khách</Text>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl group-hover:bg-white transition-colors">
                                    <div className="flex items-center gap-2">
                                        <UserOutlined className="text-gray-300" />
                                        <Text className="text-xs text-gray-500 font-medium">Khách thuê:</Text>
                                    </div>
                                    <Text className="text-sm font-bold text-gray-800">
                                        {(() => {
                                            const activeContract = contracts.find(c => c.roomId === room._id && c.status === 'active');
                                            if (activeContract) {
                                                const tenant = users.find(u => u._id === activeContract.userId);
                                                return tenant?.name || 'Khách thuê';
                                            }
                                            return 'Chưa có';
                                        })()}
                                    </Text>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl group-hover:bg-white transition-colors">
                                    <div className="flex items-center gap-2">
                                        <DollarCircleOutlined className="text-gray-300" />
                                        <Text className="text-xs text-gray-500 font-medium">Giá thuê:</Text>
                                    </div>
                                    <Text className="text-base font-extrabold text-indigo-600">{room.price?.toLocaleString()}đ</Text>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Button 
                                    className="flex-1 rounded-2xl h-10 font-bold text-xs border-gray-100 hover:border-indigo-600 hover:text-indigo-600 transition-all"
                                    onClick={() => handleViewDetail(room)}
                                >
                                    Chi tiết
                                </Button>
                                <Button 
                                    type="text" 
                                    shape="circle" 
                                    icon={<EditOutlined className="text-gray-400 hover:text-indigo-600" />} 
                                    onClick={() => handleOpenModal(room)}
                                />
                                <Button 
                                    type="text" 
                                    shape="circle" 
                                    danger 
                                    icon={<DeleteOutlined className="text-gray-400 hover:text-red-500" />} 
                                    onClick={() => handleDelete(room._id)}
                                />
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Add Room Modal */}
            <Modal
                title={<div className="text-xl font-bold pb-2 border-b border-gray-50">{editingId ? 'Chỉnh sửa phòng' : 'Thêm phòng mới'}</div>}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={500}
                centered
                className="rounded-3xl overflow-hidden"
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    className="mt-6"
                >
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="roomNumber"
                                label={<span className="font-bold text-gray-600">Số phòng</span>}
                                rules={[{ required: true, message: 'Nhập số phòng' }]}
                            >
                                <Input placeholder="Vd: 101" className="rounded-2xl h-11" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item
                                name="maxOccupants"
                                label={<span className="font-bold text-gray-600">Max khách</span>}
                                initialValue={1}
                            >
                                <InputNumber min={1} className="w-full rounded-2xl h-11 flex items-center" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item
                                name="vehicleCount"
                                label={<span className="font-bold text-gray-600">Số xe</span>}
                                initialValue={0}
                            >
                                <InputNumber min={0} className="w-full rounded-2xl h-11 flex items-center" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="services"
                        label={<span className="font-bold text-gray-600">Tiện ích phòng</span>}
                        rules={[{ required: true, message: 'Chọn ít nhất một tiện ích' }]}
                    >
                        <Select 
                            mode="multiple" 
                            placeholder="Chọn các tiện ích đi kèm" 
                            className="rounded-2xl min-h-[44px]"
                            allowClear
                        >
                            {amenities.map(item => (
                                <Select.Option key={item} value={item}>{item}</Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="price"
                        label={<span className="font-bold text-gray-600">Giá thuê (VND/tháng)</span>}
                        rules={[{ required: true, message: 'Nhập giá thuê' }]}
                    >
                        <InputNumber 
                            className="w-full rounded-2xl h-11 flex items-center" 
                            formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={value => value.replace(/\$\s?|(,*)/g, '')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="imgSrc"
                        label={<span className="font-bold text-gray-600">Đường dẫn ảnh (Tùy chọn)</span>}
                    >
                        <Input placeholder="https://..." className="rounded-2xl h-11" />
                    </Form.Item>

                    <div className="flex gap-3 justify-end mt-8">
                        <Button onClick={() => setIsModalOpen(false)} className="rounded-2xl h-11 px-6 font-medium border-gray-100">Hủy bỏ</Button>
                        <Button type="primary" htmlType="submit" loading={submitting} className="bg-indigo-600 border-none shadow-md rounded-2xl h-11 px-8 font-bold">
                            {editingId ? 'Cập nhật ngay' : 'Tạo phòng ngay'}
                        </Button>
                    </div>
                </Form>
            </Modal>

            {/* Detail Room Modal */}
            <Modal
                title={null}
                open={isDetailModalOpen}
                onCancel={() => setIsDetailModalOpen(false)}
                footer={null}
                width={850}
                centered
                className="detail-modal rounded-[40px] overflow-hidden"
            >
                {selectedRoom && (
                    <div className="relative">
                        {/* Banner Image */}
                        <div className="h-64 w-full relative overflow-hidden bg-gray-100">
                            {selectedRoom.imgSrc ? (
                                <img 
                                    src={selectedRoom.imgSrc} 
                                    alt={`Phòng ${selectedRoom.roomNumber}`} 
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                                    <HomeOutlined className="text-6xl mb-2" />
                                    <Text className="text-gray-400">Chưa có hình ảnh</Text>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                                <div>
                                    <Title level={1} className="m-0 text-white font-black tracking-tight">
                                        Phòng {selectedRoom.roomNumber}
                                    </Title>
                                    <Space className="mt-2">
                                        {getStatusTag(selectedRoom.isAvailable)}
                                        <Tag className="bg-white/20 border-none text-white rounded-full px-3 py-1 font-bold text-[10px] uppercase backdrop-blur-md">
                                            {selectedRoom.maxOccupants || 1} khách tối đa
                                        </Tag>
                                    </Space>
                                </div>
                            </div>
                        </div>

                        <div className="p-8">
                            <Row gutter={24}>
                                <Col span={14}>
                                    {/* Main Info */}
                                    <div className="mb-8">
                                        <Title level={4} className="mb-4 font-bold text-gray-800 flex items-center gap-2 uppercase text-xs tracking-widest">
                                            <InfoCircleOutlined className="text-indigo-600" /> Thông tin cơ bản
                                        </Title>
                                        <Row gutter={[16, 16]}>
                                            <Col span={12}>
                                                <div className="p-4 bg-gray-50 rounded-2xl">
                                                    <Text className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Số xe cho phép</Text>
                                                    <Text className="font-bold text-gray-700">{selectedRoom.vehicleCount || 0} xe</Text>
                                                </div>
                                            </Col>
                                            <Col span={12}>
                                                <div className="p-4 bg-gray-50 rounded-2xl">
                                                    <Text className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Khách thuê hiện tại</Text>
                                                    <Text className="font-bold text-indigo-600">
                                                        {(() => {
                                                            const activeContract = contracts.find(c => c.roomId === selectedRoom._id && c.status === 'active');
                                                            if (activeContract) {
                                                                const tenant = users.find(u => u._id === activeContract.userId);
                                                                return tenant?.name || 'Khách thuê';
                                                            }
                                                            return 'Chưa có';
                                                        })()}
                                                    </Text>
                                                </div>
                                            </Col>
                                        </Row>
                                    </div>

                                    {/* Amenities */}
                                    <div className="mb-8">
                                        <Title level={4} className="mb-4 font-bold text-gray-800 flex items-center gap-2 uppercase text-xs tracking-widest">
                                            <PlusOutlined className="text-indigo-600" /> Tiện ích phòng
                                        </Title>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedRoom.services?.map((s, idx) => (
                                                <Tag key={idx} color="default" className="m-0 rounded-xl px-4 py-1 font-bold border-gray-100 text-gray-500 bg-white shadow-sm flex items-center gap-2">
                                                    <div className="w-1 h-1 bg-indigo-400 rounded-full" /> {s}
                                                </Tag>
                                            ))}
                                            {(!selectedRoom.services || selectedRoom.services.length === 0) && (
                                                <Text type="secondary" className="italic text-xs">Phòng chưa được cấu hình tiện ích.</Text>
                                            )}
                                        </div>
                                    </div>
                                </Col>

                                <Col span={10}>
                                    <div className="p-8 bg-indigo-600 rounded-[40px] text-white h-full relative overflow-hidden shadow-2xl shadow-indigo-200">
                                        <DollarCircleOutlined className="absolute -right-6 -bottom-6 text-9xl opacity-10" />
                                        <Title level={4} className="mb-8 text-white/50 font-bold uppercase text-[10px] tracking-widest">Tài chính</Title>
                                        
                                        <div className="space-y-8 relative z-10">
                                            <div>
                                                <Text className="text-white/60 block mb-1 text-xs">Giá thuê / tháng</Text>
                                                <Title level={1} className="m-0 text-white font-black">{selectedRoom.price?.toLocaleString()}đ</Title>
                                            </div>
                                            <div className="pt-6 border-t border-white/20">
                                                <Text className="text-white/60 block mb-1 text-xs">Cọc giữ chỗ (1 tháng)</Text>
                                                <Text className="text-2xl font-bold block">{ (selectedRoom.price * 1).toLocaleString() }đ</Text>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>

                            <div className="mt-10 flex justify-end gap-3 pt-6 border-t border-gray-50">
                                <Button onClick={() => setIsDetailModalOpen(false)} className="rounded-2xl h-12 px-8 font-bold border-gray-100">Đóng</Button>
                                <Button 
                                    type="primary" 
                                    className="bg-indigo-600 border-none shadow-lg shadow-indigo-100 rounded-2xl h-12 px-10 font-bold"
                                    onClick={() => {
                                        setIsDetailModalOpen(false);
                                        handleOpenModal(selectedRoom);
                                    }}
                                >
                                    Chỉnh sửa ngay
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default RoomListPage;
