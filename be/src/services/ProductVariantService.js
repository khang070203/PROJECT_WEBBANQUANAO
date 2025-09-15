const fs = require("fs");
const { Sequelize } = require('sequelize');
const Product_Variant = require('../models/product_variant');
const Product = require('../models/product');
const Product_Image = require('../models/product_image');
const Product_Price_History = require('../models/product_price_history');
const Product_Item = require('../models/order_item');
const Order = require('../models/order');
const Order_Status_Change_History = require('../models/order_status_change_history');
const Feedback = require('../models/feedback');
const Colour = require('../models/colour');
const Size = require('../models/size');
const { Op } = require("sequelize");

const uploadImage = require('../midlewares/uploadImage');

let create = async (quantity, product_id, colour_id, size_id, files) => {
    let data = {
        quantity,
        product_id,
        colour_id,
        size_id
    };

    let newProductVariant = await Product_Variant.create(data);
    for (let file of files) {
        let imageData = {
            path: 'http://localhost:8080/static/images/' + file.path.slice(-40, file.path.length),
            product_variant_id: newProductVariant.product_variant_id
        };
        await Product_Image.create(imageData);
    }

    return newProductVariant;
}

let update = async (product_variant_id, quantity, files) => {
    let productVariant = await Product_Variant.findOne({
        where: { product_variant_id },
        include: { model: Product_Image, attributes: ['image_id', 'path'] }
    });

    if (!productVariant) throw new Error('Product Variant này không tồn tại');

    for (let file of files) {
        let fileName = file.path.slice(-40, file.path.length)
        let path = 'http://localhost:8080/static/images/' + fileName;
        await Product_Image.create({ path, product_variant_id });
    }

    for (let { image_id, path } of productVariant.Product_Images) {
        let directoryPath = __basedir + '\\public\\images\\'
        let fileName = path.slice(-40, path.length)
        fs.unlinkSync(directoryPath + fileName)
        await Product_Image.destroy({ where: { image_id } })
    }

    await productVariant.update({ quantity });

    return { message: "Cập nhật biến thể sản phẩm thành công!" };
}

let onState = async (product_variant_ids) => {
    await Product_Variant.update(
        { state: true },
        { where: { product_variant_id: product_variant_ids } }
    );
    return { message: 'Mở bán biến thể sản phẩm thành công!' };
}

let offState = async (product_variant_ids) => {
    await Product_Variant.update(
        { state: false },
        { where: { product_variant_id: product_variant_ids } }
    );
    return { message: 'Tắt biến thể sản phẩm thành công!' };
}

let updateQuantity = async (product_variant_ids, newQuantity) => {
    await Product_Variant.update(
        { quantity: newQuantity },
        { where: { product_variant_id: product_variant_ids } }
    );
    return { message: 'Cập nhật tồn kho cho biến thể sản phẩm thành công!' };
}

let deleteProductVariant = async (product_variant_ids) => {
    let product_id;

    // Check if product variants exist
    for (let product_variant_id of product_variant_ids) {
        let productVariant = await Product_Variant.findOne({ where: { product_variant_id } });
        if (!productVariant) throw new Error('Product Variant này không tồn tại');
        
        // Store the product_id from the first variant
        if (!product_id) {
            product_id = productVariant.product_id;
        }
    }

    // Delete the product variants
    await Product_Variant.destroy({ where: { product_variant_id: product_variant_ids } });

    // Check if the product exists and count its variants
    let product = await Product.findOne({ where: { product_id } });
    let count = await product.countProduct_variants();
    if (count == 0) await product.destroy();

    return { message: 'Xóa biến thể sản phẩm thành công' };
}

let detailCustomerSide = async (product_id, colour_id, size_id) => {
    let productVariant = await Product_Variant.findOne({
        attributes: ['product_variant_id', 'quantity'],
        include: [
            {
                model: Product, attributes: ['product_id'],
                include: { model: Product_Price_History, attributes: ['price'], separate: true, order: [['created_at', 'DESC']] }
            },
            { model: Product_Image, attributes: ['path'] },
        ],
        where: { product_id, colour_id, size_id, state: true },
    });

    let newProductVariant = {
        product_variant_id: productVariant.product_variant_id,
        price: productVariant.Product.Product_Price_Histories[0].price,
        quantity: productVariant.quantity,
        product_images: []
    };

    for (let image of productVariant.Product_Images) {
        newProductVariant.product_images.push(image.path);
    }

    return newProductVariant;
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
