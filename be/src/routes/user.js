const express = require('express');
const router = express.Router();
const userHandler = require('../handlers/UserHandler');

// Lấy danh sách người dùng
router.get('/', userHandler.listUser);
router.get('/:userId', userHandler.getDetailUser);

// Tạo người dùng mới
router.post('/', userHandler.createUser);

// Cập nhật thông tin người dùng
router.put('/:user_id', userHandler.updateUser);

module.exports = router;
