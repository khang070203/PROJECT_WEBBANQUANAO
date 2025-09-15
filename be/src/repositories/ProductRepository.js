const { Op } = require("sequelize");
const Product = require("../models/product");
const Product_Variant = require("../models/product_variant");
const Product_Price_History = require("../models/product_price_history");
const Product_Image = require("../models/product_image");
const Colour = require("../models/colour");
const Size = require("../models/size");

class ProductRepository {
    async createProduct(productData) {
        return await Product.create(productData);
    }

    async createPriceHistory(product_id, price) {
        return await Product_Price_History.create({ product_id, price });
    }

    async findById(product_id) {
        return await Product.findByPk(product_id);
    }

    async updateProduct(product_id, updateData) {
        return await Product.update(updateData, { where: { product_id } });
    }

    async findAllProductsForCustomers() {
        const products = await Product.findAll({
            attributes: ["product_id", "product_name", "rating", "sold", "feedback_quantity"],
            include: [
                {
                    model: Product_Variant,
                    attributes: ["product_variant_id", "colour_id"],
                    where: { state: true, quantity: { [Op.gt]: 0 } },
                    include: [
                        { model: Colour, attributes: ["colour_name"] },
                        { model: Product_Price_History, attributes: ["price"], separate: true, order: [["created_at", "DESC"]] },
                        { model: Product_Image, attributes: ["path"] },
                        { model: Size, attributes: ["size_name"] }
                    ]
                }
            ],
            order: [["created_at", "DESC"]]
        });

        return products.map(product => {
            let variants = product.Product_variants.map(variant => ({
                product_id: product.product_id,
                product_name: product.product_name,
                rating: product.rating,
                sold: product.sold,
                feedback_quantity: product.feedback_quantity,
                product_variant_id: variant.product_variant_id,
                colour_id: variant.colour_id,
                colour_name: variant.Colour.colour_name,
                price: variant.Product_Price_Histories[0].price,
                product_image: variant.Product_Images.length ? variant.Product_Images[0].path : null,
                sizes: variant.Sizes.map(size => size.size_name)
            }));

            return variants[0]; // Lấy biến thể đầu tiên theo màu sắc của sản phẩm
        });
    }
}

module.exports = new ProductRepository();
