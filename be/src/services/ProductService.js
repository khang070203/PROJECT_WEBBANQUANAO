const Product_Variant = require('../models/product_variant');
const Product = require('../models/product');
const Colour = require('../models/colour');
const Size = require('../models/size');
const Product_Price_History = require('../models/product_price_history');
const Product_Image = require('../models/product_image');
const Category = require("../models/category");
const { Op } = require("sequelize");

let create = async (product_name, category_id, price, description) => {
    let newProduct = await Product.create({ product_name, description, category_id });
    await Product_Price_History.create({
        product_id: newProduct.product_id,
        price: price
    });

    return newProduct;
}

let update = async (product_id, product_name, category_id, price, description) => {
    let category = await Category.findOne({ where: { category_id } });
    if (category == null) throw new Error('Danh mục này không tồn tại');

    let product = await Product.findOne({ where: { product_id } });
    if (product == null) throw new Error('Sản phẩm này không tồn tại');

    await Product_Price_History.create({ product_id, price });
    await product.update({ product_name, category_id, description });

    return "Success";
}
let listAdminSide = async () => {
    let listProductVariant = await Product_Variant.findAll({
        attributes: ['product_variant_id', 'quantity', 'state', 'created_at'],
        include: [
            {
                model: Product, attributes: ['product_id', 'product_name'],
                include: { model: Product_Price_History, attributes: ['price'], separate: true, order: [['created_at', 'DESC']] }
            },
            { model: Colour, attributes: ['colour_name'] },
            { model: Size, attributes: ['size_name'] },
            { model: Product_Image, attributes: ['path'] },
        ],
        order: [['created_at', 'DESC']]
    });

    return listProductVariant.map((productVariant) => {
        let newProductVariant = {
            product_id: productVariant.Product.product_id,
            product_variant_id: productVariant.product_variant_id,
            product_name: productVariant.Product.product_name,
            colour_name: productVariant.Colour.colour_name,
            size_name: productVariant.Size.size_name,
            product_image: productVariant.Product_Images[0].path,
            price: productVariant.Product.Product_Price_Histories[0].price,
            quantity: productVariant.quantity,
            state: productVariant.state,
            created_at: productVariant.created_at
        };
        return newProductVariant;
    });
}

let listCustomerSide = async (category_id) => {
    let whereClause = category_id && Number.isInteger(category_id) ? { category_id } : {};

    let listProduct = await Product.findAll({
        attributes: ['product_id'],
        order: [['created_at', 'DESC']],
        raw: true
    });

    let listProductVariant = [];

    for (let { product_id } of listProduct) {
        let listColor = await Product_Variant.findAll({
            attributes: ['colour_id'],
            where: { product_id },
            group: ['colour_id'],
            raw: true
        });

        for (let { colour_id } of listColor) {
            let listProductVariantSameColour = await Product_Variant.findAll({
                attributes: ['product_variant_id', 'colour_id'],
                include: [
                    {
                        model: Product, attributes: ['product_id', 'product_name', 'rating', 'sold', 'feedback_quantity'],
                        include: {
                            model: Product_Price_History,
                            attributes: ['price'],
                            separate: true, order: [['created_at', 'DESC']]
                        },
                        where: whereClause
                    },
                    { model: Colour, attributes: ['colour_name'] },
                    { model: Size, attributes: ['size_name'] },
                    { model: Product_Image, attributes: ['path'] },
                ],
                where: {
                    [Op.and]: [
                        { colour_id },
                        { state: true },
                        { quantity: { [Op.gt]: 0 } }
                    ]
                },
            });

            if (listProductVariantSameColour.length) {
                let productVariant = {
                    product_id: listProductVariantSameColour[0].Product.product_id,
                    product_name: listProductVariantSameColour[0].Product.product_name,
                    rating: listProductVariantSameColour[0].Product.rating,
                    sold: listProductVariantSameColour[0].Product.sold,
                    feedback_quantity: listProductVariantSameColour[0].Product.feedback_quantity,
                    product_variant_id: listProductVariantSameColour[0].product_variant_id,
                    colour_id: listProductVariantSameColour[0].colour_id,
                    colour_name: listProductVariantSameColour[0].Colour.colour_name,
                    price: listProductVariantSameColour[0].Product.Product_Price_Histories[0].price,
                    product_image: listProductVariantSameColour[0].Product_Images[0].path,
                    sizes: listProductVariantSameColour.map(({ Size }) => Size.size_name)
                };
                listProductVariant.push(productVariant);
            }
        }
    }

    return listProductVariant;
}
let detailCustomerSide = async (product_id) => {
    let productDetail = await Product.findOne({
        attributes: ['product_id', 'product_name', 'description', 'rating', 'sold', 'feedback_quantity'],
        where: { product_id },
        raw: true
    });

    if (!productDetail) {
        throw new Error('Sản phẩm không tồn tại');
    }

    return productDetail;
}

let detailAdminSide = async (product_id) => {
    let productDetail = await Product.findOne({
        attributes: ['product_id', 'product_name', 'category_id', 'description'],
        include: [
            { model: Category, attributes: ['title'] },
            { model: Product_Price_History, attributes: ['price'], separate: true, order: [['created_at', 'DESC']] },
            {
                model: Product_Variant, attributes: ['product_variant_id', 'colour_id', 'size_id', 'quantity'],
                include: [
                    { model: Colour, attributes: ['colour_name'] },
                    { model: Size, attributes: ['size_name'] },
                    { model: Product_Image, attributes: ['path'] }
                ]
            }
        ],
        where: { product_id },
    });

    if (!productDetail) {
        throw new Error('Sản phẩm không tồn tại');
    }

    let productVariantList = productDetail.product_variants.map((productVariant) => {
        let productImages = productVariant.Product_Images.map(({ path }) => { return { path } });
        return {
            product_variant_id: productVariant.product_variant_id,
            colour_id: productVariant.colour_id,
            colour_name: productVariant.Colour.colour_name,
            size_id: productVariant.size_id,
            size_name: productVariant.Size.size_name,
            quantity: productVariant.quantity,
            product_images: productImages
        }
    });

    productDetail = {
        product_id: productDetail.product_id,
        product_name: productDetail.product_name,
        category_id: productDetail.category_id,
        category_name: productDetail.Category.title,
        price: productDetail.Product_Price_Histories[0].price,
        description: productDetail.description,
        product_variant_list: productVariantList
    }

    return productDetail;
}
let listColour = async (product_id) => {
    let listColour = await Product_Variant.findAll({
        attributes: ['colour_id'],
        include: [
            { model: Colour, attributes: ['colour_name'] },
        ],
        where: { product_id },
        group: ['colour_id'],
    });

    return listColour.map((colour) => {
        return {
            colour_id: colour.colour_id,
            colour_name: colour.Colour.colour_name
        };
    });
}

let listSize = async (product_id, colour_id) => {
    let listSize = await Product_Variant.findAll({
        attributes: ['size_id'],
        include: [
            { model: Size, attributes: ['size_name'] },
        ],
        where: { product_id, colour_id, state: true },
    });

    return listSize.map((size) => {
        return {
            size_id: size.size_id,
            size_name: size.Size.size_name
        };
    });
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
