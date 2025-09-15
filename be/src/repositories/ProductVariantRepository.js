const Product_Variant = require("../models/product_variant");
const Product = require("../models/product");
const Product_Image = require("../models/product_image");
const Product_Price_History = require("../models/product_price_history");

class ProductVariantRepository {
    async create(productVariantData) {
        return await Product_Variant.create(productVariantData);
    }

    async findById(product_variant_id) {
        return await Product_Variant.findByPk(product_variant_id);
    }

    async findByAttributes(product_id, colour_id, size_id) {
        return await Product_Variant.findOne({
            attributes: ["product_variant_id", "quantity"],
            include: [
                {
                    model: Product,
                    attributes: ["product_id"],
                    include: {
                        model: Product_Price_History,
                        attributes: ["price"],
                        separate: true,
                        order: [["created_at", "DESC"]]
                    }
                },
                { model: Product_Image, attributes: ["path"] }
            ],
            where: { product_id, colour_id, size_id, state: true }
        });
    }

    async update(product_variant_id, updateData) {
        return await Product_Variant.update(updateData, { where: { product_variant_id } });
    }

    async delete(product_variant_ids) {
        return await Product_Variant.destroy({ where: { product_variant_id: product_variant_ids } });
    }

    async createImage(imageData) {
        return await Product_Image.create(imageData);
    }

    async findImagesByVariant(product_variant_id) {
        return await Product_Image.findAll({ where: { product_variant_id } });
    }

    async deleteImagesByVariant(product_variant_id) {
        return await Product_Image.destroy({ where: { product_variant_id } });
    }
}

module.exports = new ProductVariantRepository();
