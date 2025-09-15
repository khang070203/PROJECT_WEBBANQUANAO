const express = require('express');
const uploadImage = require('../midlewares/uploadImage');
const productVariantHandler = require('../handlers/ProductVariantHandler');

let router = express.Router();

// Sử dụng middleware uploadImage cho các route có xử lý dữ liệu formData
router.post('/create', uploadImage, productVariantHandler.create);
router.put('/update', uploadImage, productVariantHandler.update);
router.put('/on', productVariantHandler.onState);
router.put('/off', productVariantHandler.offState);
router.put('/update-quantity', productVariantHandler.updateQuantity);
router.delete('/delete', productVariantHandler.deleteProductVariant);
router.get('/customer/detail/:product_id/:colour_id/:size_id', productVariantHandler.detailCustomerSide);

module.exports = router;
