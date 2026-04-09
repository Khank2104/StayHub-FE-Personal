import React, { useState, useEffect } from 'react';
import { 
    Typography, Card, Form, InputNumber, Button, Row, Col, 
    notification, Divider, Space, Breadcrumb, Skeleton, Input, Select, Tag
} from 'antd';
import { 
    SettingOutlined, 
    ThunderboltOutlined, 
    WifiOutlined, 
    RestOutlined, 
    CarOutlined,
    SaveOutlined,
    SyncOutlined,
    DollarCircleOutlined,
    InfoCircleOutlined,
    PlusOutlined,
    DeleteOutlined,
    AppstoreOutlined,
    TagsOutlined
} from '@ant-design/icons';
import settingApi from '../apis/setting-api';

const { Title, Text, Paragraph } = Typography;

const SettingPage = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await settingApi.get();
            if (response.data) {
                form.setFieldsValue(response.data);
            }
        } catch (error) {
            notification.error({
                message: 'Lỗi',
                description: 'Không thể tải cấu hình hệ thống.',
                placement: 'topRight'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const onFinish = async (values) => {
        setSaving(true);
        try {
            await settingApi.update(values);
            notification.success({
                message: 'Thành công',
                description: 'Đã cập nhật đơn giá và tiện ích hệ thống.',
                placement: 'topRight'
            });
        } catch (error) {
            notification.error({
                message: 'Thất bại',
                description: 'Có lỗi xảy ra khi lưu cấu hình.',
                placement: 'topRight'
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-8">
                <Skeleton active paragraph={{ rows: 10 }} />
            </div>
        );
    }

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <div className="mb-10">
                <Breadcrumb 
                    className="mb-3"
                    items={[{ title: 'Hệ thống' }, { title: 'Cấu hình chi tiết' }]}
                />
                <div className="flex justify-between items-end">
                    <div>
                        <Title level={1} className="m-0 font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-100 italic">
                                <SettingOutlined className="text-white text-2xl" />
                            </div>
                            Cấu hình Hệ thống
                        </Title>
                        <Paragraph className="text-gray-400 mt-2 font-medium max-w-lg">
                            Quản lý đơn giá dịch vụ, danh sách tiện ích phòng và các thiết lập mặc định của hệ thống.
                        </Paragraph>
                    </div>
                    <Button 
                        icon={<SyncOutlined />} 
                        onClick={fetchData} 
                        className="rounded-xl h-11 border-gray-200 font-bold"
                    >
                        Làm mới
                    </Button>
                </div>
            </div>

            <Form 
                form={form} 
                layout="vertical" 
                onFinish={onFinish}
            >
                <Row gutter={[32, 32]}>
                    {/* Cơ bản: Điện & Nước */}
                    <Col span={8}>
                        <Card className="rounded-[40px] border-none shadow-sm h-full overflow-hidden">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                                    <ThunderboltOutlined className="text-amber-500 text-lg" />
                                </div>
                                <Title level={4} className="m-0 font-bold text-gray-800">Điện & Nước</Title>
                            </div>
                            
                            <Form.Item 
                                name="electricityPrice" 
                                label={<Text className="font-bold text-gray-500 uppercase text-[10px] tracking-widest">Giá Điện (VND/kWh)</Text>}
                            >
                                <InputNumber 
                                    className="w-full rounded-2xl h-14 flex items-center font-black text-lg bg-gray-50 border-none px-2" 
                                    formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={v => v.replace(/\$\s?|(,*)/g, '')}
                                />
                            </Form.Item>

                            <Form.Item 
                                name="waterPrice" 
                                label={<Text className="font-bold text-gray-500 uppercase text-[10px] tracking-widest">Giá Nước (VND/m³)</Text>}
                            >
                                <InputNumber 
                                    className="w-full rounded-2xl h-14 flex items-center font-black text-lg bg-gray-50 border-none px-2" 
                                    formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={v => v.replace(/\$\s?|(,*)/g, '')}
                                />
                            </Form.Item>
                        </Card>
                    </Col>

                    {/* Dịch vụ bổ sung Dynamic */}
                    <Col span={16}>
                        <Card className="rounded-[40px] border-none shadow-sm h-full overflow-hidden">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                    <AppstoreOutlined className="text-indigo-500 text-lg" />
                                </div>
                                <Title level={4} className="m-0 font-bold text-gray-800">Dịch vụ & Đơn giá mặc định</Title>
                            </div>

                            <Form.List name="extraSetting">
                                {(fields, { add, remove }) => (
                                    <>
                                        {fields.map(({ key, name, ...restField }) => (
                                            <Row key={key} gutter={16} align="bottom" className="mb-4">
                                                <Col span={10}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'name']}
                                                        label={<Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tên dịch vụ</Text>}
                                                        rules={[{ required: true, message: 'Nhập tên' }]}
                                                    >
                                                        <Input className="rounded-xl h-11 bg-gray-50 border-none" />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={6}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'defaultPrice']}
                                                        label={<Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Đơn giá</Text>}
                                                        rules={[{ required: true, message: 'Nhập giá' }]}
                                                    >
                                                        <InputNumber className="w-full rounded-xl h-11 flex items-center bg-gray-50 border-none" />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={5}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'unit']}
                                                        label={<Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Đơn vị</Text>}
                                                    >
                                                        <Select className="rounded-xl h-11 bg-gray-50 border-none">
                                                            <Select.Option value="Phòng">Phòng</Select.Option>
                                                            <Select.Option value="Chiếc">Chiếc</Select.Option>
                                                            <Select.Option value="Khách">Khách</Select.Option>
                                                        </Select>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={3} className="flex justify-center pb-2">
                                                    <Button 
                                                        type="text" 
                                                        danger 
                                                        icon={<DeleteOutlined />} 
                                                        onClick={() => remove(name)}
                                                        className="h-11 w-11 flex items-center justify-center rounded-xl hover:bg-red-50"
                                                    />
                                                </Col>
                                            </Row>
                                        ))}
                                        <Button 
                                            type="dashed" 
                                            onClick={() => add()} 
                                            block 
                                            icon={<PlusOutlined />}
                                            className="rounded-2xl h-12 border-indigo-200 text-indigo-600 hover:text-indigo-700 hover:border-indigo-600"
                                        >
                                            Thêm dịch vụ mới
                                        </Button>
                                    </>
                                )}
                            </Form.List>
                        </Card>
                    </Col>

                    {/* Tiện ích Amenities */}
                    <Col span={24}>
                        <Card className="rounded-[40px] border-none shadow-sm overflow-hidden">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                                    <TagsOutlined className="text-emerald-500 text-lg" />
                                </div>
                                <Title level={4} className="m-0 font-bold text-gray-800">Danh mục Tiện ích Phòng (Amenities)</Title>
                            </div>
                            <Paragraph className="text-gray-400 font-medium mb-6">
                                Các tiện ích này sẽ xuất hiện trong danh sách chọn khi bạn tạo hoặc chỉnh sửa phòng. Bạn có thể thêm các tiện ích mới bằng cách nhập và nhấn Enter.
                            </Paragraph>
                            <Form.Item name="amenities">
                                <Select 
                                    mode="tags" 
                                    style={{ width: '100%' }} 
                                    placeholder="Thêm tiện ích mới..." 
                                    className="custom-tags-select"
                                    tagRender={({ label, closable, onClose }) => (
                                        <Tag
                                            closable={closable}
                                            onClose={onClose}
                                            className="bg-indigo-50 text-indigo-600 border-none font-bold py-1 px-3 rounded-lg mb-2 mr-2"
                                        >
                                            {label}
                                        </Tag>
                                    )}
                                />
                            </Form.Item>
                        </Card>
                    </Col>

                    <Col span={24}>
                        <Card className="rounded-[40px] bg-indigo-900 border-none shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 rounded-full blur-3xl opacity-20 -mr-32 -mt-32"></div>
                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-400 rounded-full blur-2xl opacity-10 -ml-16 -mb-16"></div>
                            
                            <Row align="middle" gutter={48}>
                                <Col span={16}>
                                    <Space direction="vertical" size="small">
                                        <div className="flex items-center gap-2 text-indigo-200">
                                            <InfoCircleOutlined />
                                            <Text className="text-indigo-200 font-bold uppercase text-[10px] tracking-widest">Lưu ý hệ thống</Text>
                                        </div>
                                        <Title level={3} className="m-0 text-white font-black tracking-tight">Xác nhận cập nhật cấu hình toàn hệ thống.</Title>
                                        <Text className="text-indigo-300 block max-w-xl text-xs">
                                            Lưu ý: Thay đổi danh mục dịch vụ và tiện ích sẽ được áp dụng ngay lập tức cho các giao diện quản lý phòng và hóa đơn.
                                        </Text>
                                    </Space>
                                </Col>
                                <Col span={8} className="text-right">
                                    <Button 
                                        type="primary" 
                                        size="large"
                                        htmlType="submit"
                                        loading={saving}
                                        icon={<SaveOutlined />}
                                        className="h-16 px-12 bg-white text-indigo-900 border-none rounded-3xl font-black text-lg hover:scale-105 transition-transform"
                                    >
                                        Lưu cấu hình
                                    </Button>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                </Row>
            </Form>
            
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-tags-select .ant-select-selector {
                    border-radius: 24px !important;
                    padding: 4px 20px !important;
                    background-color: #f9fafb !important;
                    border: none !important;
                    min-height: 80px !important;
                }
            ` }} />
        </div>
    );
};

export default SettingPage;
