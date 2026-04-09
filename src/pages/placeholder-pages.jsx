import React from 'react';
import { Typography, Empty } from 'antd';

const BlankPage = ({ title }) => (
  <div className="p-8">
    <Typography.Title level={2}>{title}</Typography.Title>
    <div className="bg-white p-20 rounded-3xl shadow-sm flex items-center justify-center">
      <Empty description={`Tính năng ${title} đang được phát triển`} />
    </div>
  </div>
);

export const InvoicePage = () => <BlankPage title="Hóa đơn & Thanh toán" />;
export const SettingsPage = () => <BlankPage title="Cài đặt hệ thống" />;