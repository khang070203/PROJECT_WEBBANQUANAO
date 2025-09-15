// services/statService.js
const { Op, fn, col } = require('sequelize');
const User = require('../models/user');
const Product = require('../models/product');
const Order = require('../models/order');

const getTotalStats = async () => {
    try {
        // Lấy tổng số lượng người dùng, sản phẩm và đơn hàng
        const totalUsers = await User.count();
        const totalProducts = await Product.count();
        const totalOrders = await Order.count();

        return {
            totalUsers,
            totalProducts,
            totalOrders,
        };
    } catch (err) {
        throw new Error('Có lỗi xảy ra khi lấy tổng dữ liệu');
    }
};

const getRevenueBetweenDates = async (startDate, endDate) => {
    try {
        // Lấy doanh thu từ các đơn hàng trong khoảng thời gian, nhóm theo ngày
        const revenueData = await Order.findAll({
            attributes: [
                [fn('DATE', col('created_at')), 'date'], // Chuyển created_at thành ngày
                [fn('SUM', col('total_order_value')), 'revenue'] // Tính tổng doanh thu mỗi ngày
            ],
            where: {
                created_at: {
                    [Op.between]: [new Date(startDate), new Date(endDate)],
                },
            },
            group: [fn('DATE', col('created_at'))], // Nhóm theo ngày
            order: [[fn('DATE', col('created_at')), 'ASC']], // Sắp xếp theo ngày tăng dần
        });

        // Chuyển đổi dữ liệu để phù hợp với chart
        const formattedData = revenueData.map(item => ({
            date: item.dataValues.date, // Ngày
            revenue: item.dataValues.revenue, // Doanh thu
        }));

        return formattedData;
    } catch (err) {
        console.log(err);
        throw new Error('Có lỗi xảy ra khi lấy doanh thu');
    }
};

module.exports = {
    getTotalStats,
    getRevenueBetweenDates,
};
