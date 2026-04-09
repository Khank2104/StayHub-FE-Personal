import React, { useEffect, useState } from 'react';
import contractApi from '../apis/contract-api';
import invoiceApi from '../apis/invoice-api';
import useRoom from '../hooks/use-room';
import dayjs from 'dayjs';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Button, 
  Tag, 
  List,
  Avatar,
  Modal
} from 'antd';
import {
  HomeOutlined,
  DollarCircleOutlined,
  FileTextOutlined,
  ToolOutlined,
  NotificationOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const HomepageUser = () => {
  const [user, setUser] = useState(null);
  const [userContracts, setUserContracts] = useState([]);
  const [userInvoices, setUserInvoices] = useState([]);
  const [isQrModalVisible, setIsQrModalVisible] = useState(false);
  const { rooms } = useRoom();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);

      const fetchUserData = async (userId) => {
        try {
          const [contractRes, invoiceRes] = await Promise.all([
            contractApi.listByUser(userId),
            invoiceApi.listInvoicesByUser(userId)
          ]);
          setUserContracts(Array.isArray(contractRes) ? contractRes : contractRes.data || []);
          setUserInvoices(Array.isArray(invoiceRes) ? invoiceRes : invoiceRes.data || []);
        } catch (error) {
          console.error("Error fetching user data", error);
        }
      };

      if (parsedUser._id) {
        fetchUserData(parsedUser._id);
      }
    }
  }, []);

  const userContract = userContracts.find(c => c.status === 'active');
  const userRoom = rooms.find(r => r._id === (userContract?.roomId?._id || userContract?.roomId));

  const sortedInvoices = [...userInvoices].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const latestInvoice = sortedInvoices[0];
  const paidInvoices = sortedInvoices.filter(i => i.status === 'paid').slice(0, 5);


  return (
    <div className="p-4 md:p-8">
      {/* Header Profile Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl transform translate-x-1/4 -translate-y-1/4"></div>
        <div className="z-10 text-white">
          <Title level={2} className="m-0 tracking-tight font-bold !text-white">
            Xin chào, {user?.name || 'Khách thuê'}! 👋
          </Title>
          <Text className="text-indigo-100 text-base md:text-lg mt-2 block">
            Chào mừng bạn đến với trung tâm quản lý cá nhân StayHub.
          </Text>
        </div>
        <Button 
          size="large" 
          icon={<ToolOutlined />} 
          className="mt-6 md:mt-0 rounded-2xl px-6 h-12 shadow-sm border border-white/20 bg-white/10 text-white hover:!bg-white hover:!text-indigo-600 hover:scale-105 backdrop-blur-sm transition-all font-medium"
        >
          Báo cáo sự cố
        </Button>
      </div>

      {/* Quick Stats / Info Section */}
      <Row gutter={[24, 24]} className="mb-10">
        <Col xs={24} sm={24} lg={8}>
          <Card bordered={false} className="rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 h-full bg-gradient-to-br from-indigo-50 to-white hover:-translate-y-1 border border-indigo-50">
            <div className="flex justify-between items-start mb-6">
              <div className="bg-indigo-100 text-indigo-600 w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner">
                <HomeOutlined />
              </div>
              <Tag color={userContract ? "geekblue" : "default"} className="rounded-full px-4 py-1.5 border-none font-semibold shadow-sm">
                {userContract ? "Đang thuê" : "Chưa thuê phòng"}
              </Tag>
            </div>
            <Title level={4} className="m-0 font-extrabold text-gray-800 mb-2">
              {userRoom ? `Phòng ${userRoom.roomNumber}` : 'Chưa có thông tin phòng'}
            </Title>
            <Text type="secondary" className="block mb-6 font-medium">
              Hợp đồng: {userContract ? `${dayjs(userContract.startDate).format('MM/YYYY')} - ${dayjs(userContract.endDate).format('MM/YYYY')}` : 'Không có hợp đồng'}
            </Text>
            <Button type="link" className="p-0 text-indigo-600 font-bold flex items-center hover:gap-3 transition-all hover:text-indigo-800">
              Chi tiết phòng & Hợp đồng <ArrowRightOutlined className="ml-1" />
            </Button>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card bordered={false} className="rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 h-full bg-gradient-to-br from-rose-50 to-white hover:-translate-y-1 border border-rose-50 group">
            <div className="flex justify-between items-start mb-6">
              <div className="bg-rose-100 text-rose-500 w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform">
                <DollarCircleOutlined />
              </div>
              {latestInvoice && latestInvoice.status === 'unpaid' ? (
                <Tag color="error" className="rounded-full px-4 py-1.5 border-none font-semibold shadow-sm animate-pulse">Chưa thanh toán</Tag>
              ) : latestInvoice ? (
                <Tag color="success" className="rounded-full px-4 py-1.5 border-none font-semibold shadow-sm">Đã thanh toán</Tag>
              ) : (
                <Tag color="default" className="rounded-full px-4 py-1.5 border-none font-semibold shadow-sm">Chưa có hóa đơn</Tag>
              )}
            </div>
            <Text type="secondary" className="font-bold text-xs uppercase tracking-widest text-rose-400 block mb-2">Hóa đơn mới nhất</Text>
            <Title level={2} className={`m-0 font-black mb-6 tracking-tight ${latestInvoice?.status === 'unpaid' ? 'text-rose-600' : 'text-emerald-500'}`}>
              {(latestInvoice?.price || 0).toLocaleString()}đ
            </Title>
            <Button 
              type="primary" 
              onClick={() => setIsQrModalVisible(true)}
              disabled={!(latestInvoice && latestInvoice.status === 'unpaid')}
              className="bg-rose-500 hover:!bg-rose-600 rounded-xl w-full h-12 font-bold shadow-lg shadow-rose-200 border-none text-base"
            >
              Thanh toán ngay
            </Button>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card bordered={false} className="rounded-3xl shadow-sm hover:shadow-lg transition-all h-full bg-gradient-to-br from-emerald-50 to-white border border-emerald-50">
            <div className="flex items-center mb-6">
              <div className="bg-emerald-100 text-emerald-600 w-12 h-12 rounded-xl flex items-center justify-center text-2xl mr-4 shadow-inner">
                <FileTextOutlined />
              </div>
              <div>
                <Title level={5} className="m-0 font-extrabold text-gray-800">Lịch sử giao dịch</Title>
                <Text type="secondary" className="text-xs font-medium">Gần đây nhất</Text>
              </div>
            </div>
            <List
              itemLayout="horizontal"
              dataSource={paidInvoices.length > 0 ? paidInvoices : []}
              locale={{ emptyText: 'Chưa có giao dịch' }}
              renderItem={item => (
                <List.Item className="px-0 py-3 border-b border-gray-100/50 last:border-0 hover:bg-emerald-50/30 rounded-lg transition-colors px-2 -mx-2">
                  <List.Item.Meta
                    title={<Text className="text-sm font-bold text-gray-700">Thanh toán hóa đơn</Text>}
                    description={<Text className="text-xs text-gray-400 mt-1">{dayjs(item.createdAt).format('DD/MM/YYYY HH:mm')}</Text>}
                  />
                  <div className={`font-bold text-base text-emerald-500`}>+{item.price?.toLocaleString()}đ</div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Notifications / Updates */}
      <div className="flex items-center mb-6 mt-4">
        <div className="w-1.5 h-6 bg-indigo-600 rounded-full mr-3"></div>
        <Title level={3} className="text-gray-800 m-0 font-bold">
          Thông báo mới nhất
        </Title>
      </div>

      <Card bordered={false} className="rounded-3xl shadow-sm overflow-hidden border border-gray-100 bg-white/50 backdrop-blur-xl">
        <List
          itemLayout="horizontal"
          dataSource={[
            {
              title: 'Lịch bảo trì thang máy định kỳ tòa nhà',
              desc: 'Thang máy sẽ tạm ngừng hoạt động để bảo trì từ 22:00 đến 00:00 ngày 15/04. Xin lỗi vì sự bất tiện này.',
              time: '2 giờ trước',
              isNew: true
            },
            {
              title: 'Cập nhật nội quy phòng cháy chữa cháy mới',
              desc: 'Yêu cầu toàn bộ cư dân không để các vật liệu dễ cháy ngoài hành lang và tuân thủ các quy tắc an toàn đã ban hành.',
              time: '1 ngày trước',
              isNew: false
            }
          ]}
          renderItem={(item) => (
            <List.Item className={`p-6 transition-all hover:bg-gray-50/80 border-b border-gray-100 last:border-0 relative ${item.isNew ? 'bg-indigo-50/40' : ''}`}>
              {item.isNew && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>}
              <List.Item.Meta
                avatar={
                  <Avatar 
                    size={48} 
                    className={item.isNew ? "bg-indigo-100 text-indigo-600 shadow-sm" : "bg-gray-100 text-gray-400"} 
                    icon={<NotificationOutlined />} 
                  />
                }
                title={
                  <div className="flex items-center mb-1">
                    <Text className="font-extrabold text-gray-800 text-base mr-3">{item.title}</Text>
                    {item.isNew && <Tag color="indigo" className="rounded-full border-none text-xs px-2 shadow-sm font-semibold">MỚI</Tag>}
                  </div>
                }
                description={
                  <div className="mt-2 pr-4 lg:pr-24">
                    <Text className="text-gray-600 block mb-2 leading-relaxed">{item.desc}</Text>
                    <Text type="secondary" className="text-xs font-semibold uppercase tracking-wider">{item.time}</Text>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
      {/* QR Payment Modal */}
      <Modal
        title={<div className="text-center w-full mt-4 font-bold text-lg text-gray-800">Thanh toán hóa đơn</div>}
        open={isQrModalVisible}
        onCancel={() => setIsQrModalVisible(false)}
        footer={null}
        centered
        width={400}
        styles={{ 
            body: { 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                padding: '24px 0' 
            } 
        }}
      >
        <Text className="text-gray-500 mb-4 px-6 text-center block">Vui lòng quét mã QR dưới đây bằng ứng dụng ngân hàng của bạn để thanh toán hóa đơn tháng này.</Text>
        {latestInvoice && (
            <div className="bg-gray-50 p-6 rounded-3xl w-full flex justify-center mb-6 border border-gray-100">
                <img 
                    src={`https://img.vietqr.io/image/MB-0827754350-compact2.png?accountName=${encodeURIComponent('BUI QUANG KIET')}&amount=${latestInvoice.price}&addInfo=${encodeURIComponent(`Thanh toan tien phong ${userRoom?.roomNumber || ''}`)}`} 
                    alt="VietQR" 
                    className="w-64 h-64 object-contain mix-blend-multiply rounded-xl shadow-sm"
                />
            </div>
        )}
        <div className="w-full px-6 space-y-4">
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100/50">
                <Text className="text-rose-400 font-bold uppercase text-[10px] tracking-widest block mb-1">Số tiền thanh toán</Text>
                <Title level={3} className="m-0 text-rose-600 font-black">{latestInvoice?.price?.toLocaleString()}đ</Title>
            </div>
            
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100/50">
                <Text className="text-indigo-400 font-bold uppercase text-[10px] tracking-widest block mb-1">Thông tin chuyển khoản</Text>
                <div className="flex justify-between items-center mb-1">
                    <Text className="text-gray-500 text-xs">Ngân hàng</Text>
                    <Text className="font-bold text-gray-800 text-sm">MBBank</Text>
                </div>
                <div className="flex justify-between items-center mb-1">
                    <Text className="text-gray-500 text-xs">Chủ tài khoản</Text>
                    <Text className="font-bold text-gray-800 text-sm">BUI QUANG KIET</Text>
                </div>
                <div className="flex justify-between items-center">
                    <Text className="text-gray-500 text-xs">Số tài khoản</Text>
                    <Text className="font-bold text-gray-800 text-sm">0827754350</Text>
                </div>
            </div>
        </div>
        <Button 
            className="mt-6 font-bold rounded-xl h-11 px-8 text-gray-400 border-none bg-gray-100 hover:bg-gray-200 w-11/12"
            onClick={() => setIsQrModalVisible(false)}
        >
            Đóng
        </Button>
      </Modal>

    </div>
  );
};

export default HomepageUser;