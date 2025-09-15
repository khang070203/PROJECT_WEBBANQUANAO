const productService = require('../services/ProductService');

let create = async (req, res, next) => {
    const { product_name, category_id, price, description } = req.body;

    if (!product_name || !category_id || !price || !description) {
        return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });
    }

    try {
        const newProduct = await productService.create(product_name, category_id, price, description);
        res.send(newProduct);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi tạo sản phẩm vui lòng thử lại' });
    }
}

let update = async (req, res, next) => {
    const { product_id, product_name, category_id, price, description } = req.body;

    if (!product_id || !product_name || !category_id || !price || !description) {
        return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });
    }

    try {
        const result = await productService.update(product_id, product_name, category_id, price, description);
        res.send(result);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi khi cập nhật sản phẩm vui lòng thử lại' });
    }
}

let listAdminSide = async (req, res, next) => {
    try {
        const listProductVariant = await productService.listAdminSide();
        res.send(listProductVariant);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let listCustomerSide = async (req, res, next) => {
    const category_id = Number(req.query.category);
    try {
        const listProductVariant = await productService.listCustomerSide(category_id);
        res.send(listProductVariant);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let detailCustomerSide = async (req, res, next) => {
    const product_id = req.params.product_id;

    if (!product_id) {
        return res.status(400).send({ message: 'Trường product_id không tồn tại' });
    }

    try {
        const productDetail = await productService.detailCustomerSide(product_id);
        res.send(productDetail);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let detailAdminSide = async (req, res, next) => {
    const product_id = req.params.product_id;

    if (!product_id) {
        return res.status(400).send({ message: 'Trường product_id không tồn tại' });
    }

    try {
        const productDetail = await productService.detailAdminSide(product_id);
        res.send(productDetail);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let listColour = async (req, res, next) => {
    const product_id = req.params.product_id;

    if (!product_id) {
        return res.status(400).send({ message: 'Trường product_id không tồn tại' });
    }

    try {
        const colours = await productService.listColour(product_id);
        res.send(colours);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let listSize = async (req, res, next) => {
    const { product_id, colour_id } = req.params;

    if (!product_id || !colour_id) {
        return res.status(400).send({ message: 'Trường product_id hoặc colour_id không tồn tại' });
    }

    try {
        const sizes = await productService.listSize(product_id, colour_id);
        res.send(sizes);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}
module.exports = {
    create,
    update,
    listAdminSide,
    listCustomerSide,
    detailCustomerSide,
    detailAdminSide,
    listColour,
    listSize
};
