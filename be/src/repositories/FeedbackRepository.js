const Feedback = require("../models/feedback");
const Product_Variant = require("../models/product_variant");
const User = require("../models/user");
const Customer_Info = require("../models/customer_info");
const Colour = require("../models/colour");
const Size = require("../models/size");

class FeedbackRepository {
    async createFeedback(feedbackData) {
        return await Feedback.create(feedbackData);
    }

    async findByUserAndProduct(user_id, product_variant_id) {
        return await Feedback.findOne({ where: { user_id, product_variant_id } });
    }

    async findById(feedback_id) {
        return await Feedback.findByPk(feedback_id);
    }

    async updateFeedback(feedback_id, updateData) {
        return await Feedback.update(updateData, { where: { feedback_id } });
    }

    async findAllByProduct(product_id) {
        return await Feedback.findAll({
            attributes: ["rate", "content", "created_at"],
            include: [
                {
                    model: User,
                    include: [{ model: Customer_Info, attributes: ["customer_name"] }]
                },
                {
                    model: Product_Variant, where: { product_id },
                    include: [
                        { model: Colour, attributes: ["colour_name"] },
                        { model: Size, attributes: ["size_name"] },
                    ]
                }
            ],
            order: [["created_at", "DESC"]]
        });
    }
}

module.exports = new FeedbackRepository();
