const productVariantService = require('../services/ProductVariantService');

let create = async (req, res, next) => {
    const { quantity, product_id, colour_id, size_id } = req.body;
    const files = req.files;

    if (!quantity || !product_id || !colour_id || !size_id || !files) {
        return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });
    }

    try {
        const newProductVariant = await productVariantService.create(quantity, product_id, colour_id, size_id, files);
        res.send(newProductVariant);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let update = async (req, res, next) => {
    const { product_variant_id, quantity } = req.body;
    const files = req.files;

    if (!product_variant_id || !quantity || !files) {
        return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });
    }

    try {
        const result = await productVariantService.update(product_variant_id, quantity, files);
        res.send(result);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let onState = async (req, res, next) => {
    const { product_variant_ids } = req.body;
    if (!product_variant_ids) {
        return res.status(400).send({ message: 'Trường product_variant_ids không tồn tại' });
    }

    try {
        const result = await productVariantService.onState(product_variant_ids);
        res.send(result);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let offState = async (req, res, next) => {
    const { product_variant_ids } = req.body;
    if (!product_variant_ids) {
        return res.status(400).send({ message: 'Trường product_variant_ids không tồn tại' });
    }

    try {
        const result = await productVariantService.offState(product_variant_ids);
        res.send(result);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let updateQuantity = async (req, res, next) => {
    const { product_variant_ids, quantity } = req.body;
    if (!product_variant_ids || !quantity) {
        return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });
    }

    try {
        const result = await productVariantService.updateQuantity(product_variant_ids, quantity);
        res.send(result);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let deleteProductVariant = async (req, res, next) => {
    const { product_variant_ids } = req.body;
    if (!product_variant_ids) {
        return res.status(400).send({ message: 'Trường product_variant_ids không tồn tại' });
    }

    try {
        const result = await productVariantService.deleteProductVariant(product_variant_ids);
        res.send(result);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let detailCustomerSide = async (req, res, next) => {
    const { product_id, colour_id, size_id } = req.params;

    if (!product_id || !colour_id || !size_id) {
        return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });
    }

    try {
        const productVariant = await productVariantService.detailCustomerSide(product_id, colour_id, size_id);
        res.send(productVariant);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

module.exports = {
    create,
    update,
    onState,
    offState,
    updateQuantity,
    deleteProductVariant,
    detailCustomerSide
};
