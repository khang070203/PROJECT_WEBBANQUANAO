// controllers/statController.js
const statService = require('../services/StatService');

const getTotalStats = async (req, res, next) => {
    try {
        const stats = await statService.getTotalStats();
        return res.status(200).send(stats);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: err.message });
    }
};

const getRevenueBetweenDates = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;

        // Kiểm tra tính hợp lệ của các tham số ngày
        if (!startDate || !endDate) {
            return res.status(400).send({ message: 'Cần cung cấp startDate và endDate' });
        }

        const revenue = await statService.getRevenueBetweenDates(startDate, endDate);
        return res.status(200).send({ totalRevenue: revenue });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: err.message });
    }
};

module.exports = {
    getTotalStats,
    getRevenueBetweenDates,
};
