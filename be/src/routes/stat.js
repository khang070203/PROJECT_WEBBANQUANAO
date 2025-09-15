// routes/statRoutes.js
const express = require('express');
const router = express.Router();
const statHandler = require('../handlers/StatHandler');

// API lấy tổng người dùng, sản phẩm và đơn hàng
router.get('/total-stats', statHandler.getTotalStats);

// API lấy doanh thu từ ngày đến ngày
router.get('/revenue', statHandler.getRevenueBetweenDates);

module.exports = router;
