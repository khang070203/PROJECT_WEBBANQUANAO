import React, { useEffect, useState } from 'react';
import { Card, Row, Col, DatePicker, Spin, Divider } from 'antd';
import axios from 'axios';
import { homeAPI } from '@/config';
import Header from '@/components/Header';
import { FaUsers, FaBoxOpen, FaShoppingCart } from 'react-icons/fa';
import dynamic from 'next/dynamic';

// Tải ReactApexChart chỉ khi trên client-side
const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

const { RangePicker } = DatePicker;

const HomePage = () => {
    const [stats, setStats] = useState({ totalUsers: 0, totalProducts: 0, totalOrders: 0 });
    const [revenueData, setRevenueData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedDates, setSelectedDates] = useState([null, null]);

    // Fetching stats data
    const fetchStats = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${homeAPI}/stat/total-stats`);
            setStats({
                totalUsers: response.data.totalUsers,
                totalProducts: response.data.totalProducts,
                totalOrders: response.data.totalOrders,
            });
        } catch (err) {
            console.error('Error fetching stats:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetching revenue data between selected dates
    const getRevenueBetweenDates = async (startDate, endDate) => {
        setLoading(true);
        try {
            const response = await axios.get(`${homeAPI}/stat/revenue`, {
                params: { startDate, endDate },
            });
            setRevenueData(response.data.totalRevenue);
        } catch (err) {
            console.error('Error fetching revenue data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const handleDateChange = async (dates) => {
        setSelectedDates(dates);
        if (dates && dates.length === 2) {
            const [startDate, endDate] = dates;
            await getRevenueBetweenDates(startDate.format('YYYY-MM-DD'), endDate.format('YYYY-MM-DD'));
        }
    };

    // Chart options for ApexCharts
    const chartOptions = {
        chart: {
            id: 'revenue-chart',
            toolbar: { show: false },
            background: '#f8f9fa',
        },
        xaxis: {
            categories: revenueData.map((item) => item.date),
        },
        colors: ['#4caf50'], // Set chart color to green
        stroke: {
            curve: 'smooth',
        },
        grid: {
            borderColor: '#f1f1f1',
        },
    };

    const chartSeries = [
        {
            name: 'Revenue',
            data: revenueData.map((item) => item.revenue),
        },
    ];

    return (
        <div className="home-page">
            <Header title="Dashboard" />

            {/* Stat cards */}
            <Row gutter={16}>
                <Col span={8}>
                    <Card
                        title="Tổng số người dùng"
                        loading={loading}
                        extra={<FaUsers style={{ fontSize: '24px', color: '#1890ff' }} />}
                        bordered={false}
                        style={{ textAlign: 'center', background: '#f0f8ff' }}
                    >
                        <h2>{stats.totalUsers}</h2>
                    </Card>
                </Col>
                <Col span={8}>
                    <Card
                        title="Tổng số sản phẩm"
                        loading={loading}
                        extra={<FaBoxOpen style={{ fontSize: '24px', color: '#1890ff' }} />}
                        bordered={false}
                        style={{ textAlign: 'center', background: '#f0f8ff' }}
                    >
                        <h2>{stats.totalProducts}</h2>
                    </Card>
                </Col>
                <Col span={8}>
                    <Card
                        title="Tổng số đơn hàng"
                        loading={loading}
                        extra={<FaShoppingCart style={{ fontSize: '24px', color: '#1890ff' }} />}
                        bordered={false}
                        style={{ textAlign: 'center', background: '#f0f8ff' }}
                    >
                        <h2>{stats.totalOrders}</h2>
                    </Card>
                </Col>
            </Row>

            <Divider />

            {/* Date range picker */}
            <div style={{ marginTop: 20, textAlign: 'center' }}>
                <RangePicker onChange={handleDateChange} style={{ width: '80%', maxWidth: 400 }} />
            </div>

            {/* Revenue chart */}
            <div style={{ marginTop: 40, textAlign: 'center' }}>
                <Spin spinning={loading} tip="Đang tải dữ liệu...">
                    <ReactApexChart
                        options={chartOptions}
                        series={chartSeries}
                        type="line"
                        height={350}
                    />
                </Spin>
            </div>
        </div>
    );
};

export default HomePage;
