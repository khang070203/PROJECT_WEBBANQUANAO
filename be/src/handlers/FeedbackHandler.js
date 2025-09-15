const feedbackService = require('../services/feedbackService');

let create = async (req, res, next) => {
    const { product_variant_id, rate, content } = req.body;
    const customer_id = req.token.customer_id;

    if (!product_variant_id || !rate || !content) return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });

    try {
        const feedback = await feedbackService.create(customer_id, product_variant_id, rate, content);
        res.send(feedback);
    } catch (err) {
        console.log(err);
        return res.status(400).send({ message: err.message });
    }
}

let update = async (req, res, next) => {
    const { feedback_id, rate, content } = req.body;

    if (!feedback_id || !rate || !content) return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });

    try {
        const result = await feedbackService.update(feedback_id, rate, content);
        res.send(result);
    } catch (err) {
        console.log(err);
        return res.status(400).send({ message: err.message });
    }
}

let detail = async (req, res, next) => {
    const customer_id = req.token.customer_id;
    const { product_variant_id } = req.params;

    if (!product_variant_id) return res.status(400).send({ message: 'Trường product_variant_id không hợp lệ' });

    try {
        const feedback = await feedbackService.detail(customer_id, product_variant_id);
        res.send(feedback);
    } catch (err) {
        console.log(err);
        return res.status(400).send({ message: err.message });
    }
}

let list = async (req, res, next) => {
    const { product_id } = req.params;

    if (!product_id) return res.status(400).send({ message: 'Trường product_id không hợp lệ' });

    try {
        const feedbackList = await feedbackService.list(product_id);
        res.send(feedbackList);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi xảy ra, vui lòng thử lại' });
    }
}

module.exports = {
    create,
    update,
    detail,
    list
};
