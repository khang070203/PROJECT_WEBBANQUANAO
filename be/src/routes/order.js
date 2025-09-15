const express = require('express');

const orderHandler = require('../handlers/OrderHandler');
const jwtAuth = require('../midlewares/jwtAuth');

let router = express.Router();

router.post('/create', jwtAuth, orderHandler.create);

router.get('/admin/list', orderHandler.listAdminSide);

router.get('/customer/list', jwtAuth, orderHandler.listCustomerSide);

router.get('/detail/:order_id', jwtAuth, orderHandler.detailCustomerSide);

router.get('/admin/detail/:order_id', orderHandler.detailAdminSide);

router.put('/change-status/:order_id/:state_id', orderHandler.changeStatus);

module.exports = router;
