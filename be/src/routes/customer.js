const express = require('express');

const customerHandler = require('../handlers/CustomerHandler');
const jwtAuth = require('../midlewares/jwtAuth');

let router = express.Router();

router.post('/register', customerHandler.register);

router.post('/login', customerHandler.login);

router.post('/logout', customerHandler.logout);

router.post('/refresh', customerHandler.refreshAccessToken);

router.get('/infor', jwtAuth, customerHandler.getInfor);

router.put('/update', jwtAuth, customerHandler.update);

module.exports = router;
