const express = require('express');

const feedbackHandler = require('../handlers/FeedbackHandler');
const jwtAuth = require('../midlewares/jwtAuth');

let router = express.Router();

router.get('/list/:product_id', feedbackHandler.list);

router.get('/detail/:product_variant_id', jwtAuth, feedbackHandler.detail);

router.post('/create', jwtAuth, feedbackHandler.create);

router.put('/update', jwtAuth, feedbackHandler.update);

module.exports = router;
