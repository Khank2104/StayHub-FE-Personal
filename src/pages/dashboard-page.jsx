import React from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Typography, 
  Button, 
  Tag, 
  Tooltip 
} from 'antd';
import {
  UserOutlined,
  PlusOutlined,
  DollarCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  AppstoreOutlined
} from '@ant-design/icons';
import useRoom from '../hooks/use-room';

const { Title, Text } = Typography;


const DashboardPage = () => {
  
  const { rooms, loading } = useRoom();

  const getStatusTag = (isAvailable) => {
    if (isAvailable) {
      return <Tag color="green" className="rounded-full px-3">Còn trống</Tag>;
    }
    return <Tag color="blue" className="rounded-full px-3">Đang thuê</Tag>;
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <Text className="text-gray-400 font-medium">Đang tải danh sách phòng...</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <Title level={2} className="m-0 text-gray-800 tracking-tight font-bold">Chào buổi sáng! ✨</Title>
          <Text type="secondary" className="text-lg">Dưới đây là tóm tắt tình hình các phòng của bạn hôm nay.</Text>
        </div>
        <Button 
          type="primary" 
          size="large" 
          icon={<PlusOutlined />} 
          className="bg-indigo-600 rounded-xl px-6 h-12 shadow-lg shadow-indigo-200 hover:scale-105 transition-transform border-none flex items-center"
        >
          Thêm phòng mới
        </Button>
      </div>

      {/* Stats Section */}
      <Row gutter={[24, 24]} className="mb-10">
        {[
          { title: 'Tổng số phòng', value: rooms.length, icon: <AppstoreOutlined />, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { title: 'Phòng đang thuê', value: rooms.filter(r => !r.isAvailable).length, icon: <CheckCircleOutlined />, color: 'text-blue-600', bg: 'bg-blue-50' },
          { title: 'Phòng trống', value: rooms.filter(r => r.isAvailable).length, icon: <ClockCircleOutlined />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card bordered={false} className="rounded-3xl shadow-sm hover:shadow-md transition-all overflow-hidden group">
              <div className="flex items-center">
                <div className={`${stat.bg} ${stat.color} w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mr-5 group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
                <Statistic title={<span className="text-gray-400 font-medium uppercase tracking-wider text-xs">{stat.title}</span>} value={stat.value} valueStyle={{ fontWeight: 800, fontSize: '28px', color: '#1f2937' }} />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Rooms Grid */}
      <Title level={3} className="text-gray-800 mb-6 font-bold flex items-center">
        <div className="w-2 h-8 bg-indigo-600 rounded-full mr-3"></div>
        Danh sách phòng gần đây
      </Title>
      
      <Row gutter={[24, 24]}>
        {rooms.length > 0 ? (
          rooms.map((room) => (
            <Col xs={24} sm={12} lg={8} key={room.roomNumber}>
              <Card 
                hoverable 
                className="rounded-3xl border-none shadow-sm hover:shadow-xl transition-all duration-300 group"
                actions={[
                  <Tooltip title="Chi tiết"><Text className="group-hover:text-indigo-600 transition-colors font-medium">Chi tiết</Text></Tooltip>,
                  <Tooltip title="Hóa đơn"><Text className="group-hover:text-indigo-600 transition-colors font-medium">Hóa đơn</Text></Tooltip>,
                  <Tooltip title="Sửa"><Text className="group-hover:text-indigo-600 transition-colors font-medium">Sửa</Text></Tooltip>,
                ]}
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <Title level={4} className="m-0 font-extrabold text-2xl group-hover:text-indigo-600 transition-colors">Phòng {room.roomNumber}</Title>
                    <Text type="secondary" className="text-sm font-medium">{room.type || 'Phòng cho thuê'}</Text>
                  </div>
                  {getStatusTag(room.isAvailable)}
                </div>
                
                <div className="space-y-4 mb-2">
                  {/* <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl group-hover:bg-indigo-50/50 transition-colors">
                    <div className="flex items-center">
                      <UserOutlined className="text-gray-400 mr-3" />
                      <Text className="text-gray-600 font-medium">Khách thuê:</Text>
                    </div>
                    <Text className="font-bold text-gray-800">{room.tenantName || 'Chưa có'}</Text>
                  </div> */}
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl group-hover:bg-indigo-50/50 transition-colors">
                    <div className="flex items-center">
                      <DollarCircleOutlined className="text-gray-400 mr-3" />
                      <Text className="text-gray-600 font-medium">Giá thuê:</Text>
                    </div>
                    <Text className="font-bold text-indigo-600 text-lg">{room.price?.toLocaleString()}đ</Text>
                  </div>
                </div>
              </Card>
            </Col>
          ))
        ) : (
          <Col span={24}>
            <div className="bg-white p-12 rounded-3xl text-center border border-dashed border-gray-200">
              <Text type="secondary" className="text-lg">Không tìm thấy phòng nào.</Text>
            </div>
          </Col>
        )}
      </Row>

    </div>
  );
};

export default DashboardPage;

