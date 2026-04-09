import React, { useState } from 'react';
import { Table, Tag, Button, Typography, Card, Input, Space, Row, Col, Modal, Form, InputNumber, notification, Breadcrumb, DatePicker, Select } from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
  ExperimentOutlined,
  DashboardOutlined,
  CalendarOutlined,
  HomeOutlined
} from '@ant-design/icons';
import useMeterReading from '../hooks/use-meter-readiang';
import useRoom from '../hooks/use-room';
import meterApi from '../apis/meter-readiang-api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const MeterReadingPage = () => {
    const { readings = [], loading = false, refresh = () => {} } = useMeterReading() || {};
    const { rooms = [] } = useRoom() || {};
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const columns = [
        {
            title: 'THÔNG TIN PHÒNG',
            key: 'roomInfo',
            render: (_, record) => (
                <Space>
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                        <HomeOutlined className="text-indigo-600" />
                    </div>
                    <div className="flex flex-col">
                        <Text className="font-bold text-gray-800">Phòng {record?.roomNumber || 'N/A'}</Text>
                        <Text className="text-[10px] text-gray-400 font-medium tracking-tight">Tháng {(record?.month || 0) + 1}/{record?.year || '...'}</Text>
                    </div>
                </Space>
            ),
        },
        {
            title: 'CHỈ SỐ ĐIỆN (kWh)',
            key: 'electric',
            render: (_, record) => {
                const diff = (record?.newElectricMeter || 0) - (record?.oldElectricMeter || 0);
                return (
                    <div className="flex items-center gap-4 bg-amber-50/50 p-2 rounded-xl border border-amber-100/50">
                        <div className="flex flex-col min-w-[50px]">
                            <Text className="text-[10px] text-amber-600 font-bold uppercase tracking-tighter">Cũ</Text>
                            <Text className="font-medium text-gray-500">{record?.oldElectricMeter || 0}</Text>
                        </div>
                        <div className="h-6 w-[1px] bg-amber-200" />
                        <div className="flex flex-col min-w-[50px]">
                            <Text className="text-[10px] text-amber-600 font-bold uppercase tracking-tighter">Mới</Text>
                            <Text className="font-bold text-gray-800">{record?.newElectricMeter || 0}</Text>
                        </div>
                        <Tag color="orange" className="ml-auto rounded-lg border-none font-extrabold mr-0">
                            +{diff >= 0 ? diff : 0}
                        </Tag>
                    </div>
                );
            },
        },
        {
            title: 'CHỈ SỐ NƯỚC (m³)',
            key: 'water',
            render: (_, record) => {
                const diff = (record?.newWaterMeter || 0) - (record?.oldWaterMeter || 0);
                return (
                    <div className="flex items-center gap-4 bg-blue-50/50 p-2 rounded-xl border border-blue-100/50">
                        <div className="flex flex-col min-w-[50px]">
                            <Text className="text-[10px] text-blue-600 font-bold uppercase tracking-tighter">Cũ</Text>
                            <Text className="font-medium text-gray-500">{record?.oldWaterMeter || 0}</Text>
                        </div>
                        <div className="h-6 w-[1px] bg-blue-200" />
                        <div className="flex flex-col min-w-[50px]">
                            <Text className="text-[10px] text-blue-600 font-bold uppercase tracking-tighter">Mới</Text>
                            <Text className="font-bold text-gray-800">{record?.newWaterMeter || 0}</Text>
                        </div>
                        <Tag color="blue" className="ml-auto rounded-lg border-none font-extrabold mr-0">
                            +{diff >= 0 ? diff : 0}
                        </Tag>
                    </div>
                );
            },
        },
        {
            title: 'THAO TÁC',
            key: 'action',
            width: 120,
            render: (_, record) => (
                <Space>
                    <Button 
                        type="text" 
                        shape="circle" 
                        icon={<EditOutlined className="text-gray-400 hover:text-indigo-600" />} 
                        onClick={() => handleOpenEdit(record)}
                    />
                    <Button 
                        type="text" 
                        shape="circle" 
                        danger 
                        icon={<DeleteOutlined className="text-gray-400 hover:text-red-500" />} 
                        onClick={() => handleDelete(record._id)}
                    />
                </Space>
            ),
        },
    ];

    const onFinish = async (values) => {
        setSubmitting(true);
        try {
            const data = {
                ...values,
                month: values.date ? values.date.month() : dayjs().month(),
                year: values.date ? values.date.year() : dayjs().year()
            };
            delete data.date;

            if (editingId) {
                await meterApi.update(editingId, data);
                notification.success({
                    message: 'Thành công',
                    description: 'Đã cập nhật chỉ số điện nước.',
                });
            } else {
                await meterApi.create(data);
                notification.success({
                    message: 'Thành công',
                    description: 'Đã ghi chỉ số điện nước mới cho phòng.',
                });
            }

            setIsModalOpen(false);
            setEditingId(null);
            form.resetFields();
            if (refresh) refresh();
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

    const handleOpenEdit = (record) => {
        setEditingId(record._id);
        form.setFieldsValue({
            ...record,
            date: dayjs().month(record.month).year(record.year)
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        Modal.confirm({
            title: 'Xác nhận xóa',
            content: 'Bạn có chắc chắn muốn xóa bản ghi chỉ số này?',
            okText: 'Xóa ngay',
            okType: 'danger',
            cancelText: 'Hủy',
            onOk: async () => {
                try {
                    await meterApi.delete(id);
                    notification.success({ message: 'Đã xóa thành công' });
                    refresh();
                } catch (error) {
                    notification.error({ message: 'Lỗi', description: 'Không thể xóa bản ghi.' });
                }
            }
        });
    };

    const handleOpenModal = () => {
        setEditingId(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <Breadcrumb 
                        className="mb-2"
                        items={[{ title: 'Hệ thống' }, { title: 'Điện nước' }]}
                    />
                    <Title level={2} className="m-0 font-extrabold text-gray-900 tracking-tight">Ghi chỉ số điện nước</Title>
                    <Text type="secondary" className="text-gray-400 font-medium">Theo dõi tiêu thụ điện nước hàng tháng của từng phòng.</Text>
                </div>
                <Space>
                    <Button icon={<ReloadOutlined />} onClick={refresh} className="rounded-xl h-11 border-gray-200 font-medium">Làm mới</Button>
                    <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleOpenModal}
                        className="bg-indigo-600 rounded-xl h-11 px-6 font-bold shadow-lg shadow-indigo-100 border-none"
                    >
                        Ghi chỉ số mới
                    </Button>
                </Space>
            </div>

            <Row gutter={[24, 24]} className="mb-8">
                <Col span={8}>
                    <Card className="rounded-[32px] border-none shadow-sm bg-white border-dashed border-2 border-gray-100 flex items-center justify-center py-7">
                        <div className="text-center">
                            <CalendarOutlined className="text-3xl text-gray-100 mb-2" />
                            <Text className="block text-gray-400 font-bold uppercase text-[10px] tracking-widest">Kỳ hiện tại</Text>
                            <Text className="block text-gray-800 font-extrabold text-xl">Tháng {dayjs().format('MM/YYYY')}</Text>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Card className="rounded-[40px] border-none shadow-sm overflow-hidden">
                <div className="mb-6 flex justify-between items-center px-4 pt-4">
                    <Input 
                        placeholder="Tìm theo số phòng..." 
                        prefix={<SearchOutlined className="text-gray-400 mr-2" />} 
                        className="max-w-xs bg-gray-50 border-none rounded-2xl h-11"
                    />
                    <Text type="secondary" className="text-xs font-bold uppercase tracking-widest text-gray-400">Đang hiển thị {readings?.length || 0} bản ghi</Text>
                </div>

                <Table 
                    columns={columns} 
                    dataSource={readings || []} 
                    loading={loading}
                    rowKey={(record) => record._id || Math.random()}
                    pagination={{ pageSize: 15 }}
                    className="custom-table"
                />
            </Card>

            <Modal
                title={<div className="text-xl font-bold pb-2 border-b border-gray-50">{editingId ? 'Cập nhật chỉ số' : 'Ghi chỉ số định kỳ'}</div>}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={520}
                centered
                className="rounded-[32px] overflow-hidden"
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    className="mt-6"
                >
                    <Form.Item
                        name="roomId"
                        label={<span className="font-bold text-gray-600">Chọn phòng</span>}
                        rules={[{ required: true, message: 'Vui lòng chọn phòng' }]}
                    >
                        <Select placeholder="Chọn số phòng" className="rounded-2xl h-11 appearance-none">
                            {rooms && rooms.map(room => (
                                <Select.Option key={room._id} value={room._id}>Phòng {room.roomNumber}</Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="date"
                        label={<span className="font-bold text-gray-600">Tháng ghi chỉ số</span>}
                        initialValue={dayjs()}
                        rules={[{ required: true }]}
                    >
                        <DatePicker picker="month" className="w-full rounded-2xl h-11" format="MM/YYYY" placeholder="Chọn tháng" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Title level={5} className="mb-4 text-amber-600 flex items-center gap-2 font-black uppercase text-[10px] tracking-widest"><ThunderboltOutlined /> Chỉ số điện</Title>
                            <Form.Item name="oldElectricMeter" label={<span className="text-xs font-bold text-gray-400 uppercase">Chỉ số cũ</span>} rules={[{ required: true }]} initialValue={0}>
                                <InputNumber bordered={false} className="w-full rounded-xl h-10 flex items-center px-2 bg-gray-50" />
                            </Form.Item>
                            <Form.Item name="newElectricMeter" label={<span className="text-xs font-bold text-gray-400 uppercase">Chỉ số mới</span>} rules={[{ required: true }]} initialValue={0}>
                                <InputNumber bordered={false} className="w-full rounded-xl h-10 flex items-center px-2 bg-amber-50" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Title level={5} className="mb-4 text-blue-600 flex items-center gap-2 font-black uppercase text-[10px] tracking-widest"><ExperimentOutlined /> Chỉ số nước</Title>
                            <Form.Item name="oldWaterMeter" label={<span className="text-xs font-bold text-gray-400 uppercase">Chỉ số cũ</span>} rules={[{ required: true }]} initialValue={0}>
                                <InputNumber bordered={false} className="w-full rounded-xl h-10 flex items-center px-2 bg-gray-50" />
                            </Form.Item>
                            <Form.Item name="newWaterMeter" label={<span className="text-xs font-bold text-gray-400 uppercase">Chỉ số mới</span>} rules={[{ required: true }]} initialValue={0}>
                                <InputNumber bordered={false} className="w-full rounded-xl h-10 flex items-center px-2 bg-blue-50" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <div className="flex gap-3 justify-end mt-8">
                        <Button onClick={() => { setIsModalOpen(false); setEditingId(null); }} className="rounded-2xl h-11 px-6 font-medium">Hủy</Button>
                        <Button type="primary" htmlType="submit" loading={submitting} className="bg-indigo-600 border-none shadow-md rounded-2xl h-11 px-10 font-bold">
                            {editingId ? 'Cập nhật' : 'Lưu chỉ số'}
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default MeterReadingPage;
