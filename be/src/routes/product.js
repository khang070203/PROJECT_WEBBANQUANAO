const express = require('express');

const productHandler = require('../handlers/ProductHandler');

let router = express.Router();

router.post('/create', productHandler.create);

router.put('/update', productHandler.update);

router.get('/admin/list', productHandler.listAdminSide);

router.get('/customer/list', productHandler.listCustomerSide);

router.get('/customer/detail/:product_id', productHandler.detailCustomerSide);

router.get('/admin/detail/:product_id', productHandler.detailAdminSide);

router.get('/customer/list-colour/:product_id', productHandler.listColour);

router.get('/customer/list-size/:product_id/:colour_id', productHandler.listSize);

module.exports = router;
