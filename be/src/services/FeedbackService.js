const { Sequelize } = require('sequelize');
const { jwtDecode } = require('jwt-decode');
const Feedback = require('../models/feedback');
const User = require('../models/user');
const Product_Variant = require('../models/product_variant');
const Product = require('../models/product');
const Order = require('../models/order');
const Order_Item = require('../models/order_item');
const Order_Status_Change_History = require('../models/order_status_change_history');
const Customer_Info = require('../models/customer_info');
const Colour = require('../models/colour');
const Size = require('../models/size');

// Tạo Feedback
let create = async (customer_id, product_variant_id, rate, content) => {
    // Kiểm tra Customer tồn tại
    let customer = await User.findOne({ where: { user_id: customer_id, role_id: 2 } });
    if (!customer) throw new Error('Customer này không tồn tại');

    // Kiểm tra Product Variant tồn tại
    let productVariant = await Product_Variant.findOne({ where: { product_variant_id } });
    if (!productVariant) throw new Error('Product Variant này không tồn tại');

    // Kiểm tra feedback đã tồn tại chưa
    let feedback = await Feedback.findOne({ where: { user_id: customer_id, product_variant_id } });
    if (feedback) throw new Error('Feedback đã tồn tại');

    // Kiểm tra customer có mua sản phẩm hay không
    let order = await Order.findOne({
        attributes: ['order_id', 'total_order_value'],
        include: [
            { model: Order_Item, where: { product_variant_id } },
            { model: Order_Status_Change_History, where: { state_id: 4 } },
        ],
        where: { user_id: customer_id },
    });

    if (order) {
        let newFeedback = await Feedback.create({ user_id: customer_id, product_variant_id, rate, content });

        // Cập nhật Rating và feedbackQuantity cho product
        let product = await productVariant.getProduct();
        let product_id = product.product_id;

        let [result] = await Feedback.findAll({
            attributes: [
                [Sequelize.fn('avg', Sequelize.col('rate')), 'avg'],
                [Sequelize.fn('count', Sequelize.col('rate')), 'count']
            ],
            include: {
                model: Product_Variant,
                where: { product_id }
            },
            group: ['product_variant.product_variant_id'] // Add the GROUP BY clause
        });


        let rating = parseFloat(result.dataValues.avg);
        let feedback_quantity = parseInt(result.dataValues.count);
        await product.update({ rating, feedback_quantity });

        return newFeedback;
    } else {
        throw new Error('Feedback không hợp lệ');
    }
}

// Cập nhật Feedback
let update = async (feedback_id, rate, content) => {
    let feedback = await Feedback.findOne({ where: { feedback_id } });
    if (!feedback) throw new Error('Feedback này không tồn tại');

    await feedback.update({ rate, content });

    let productVariant = await feedback.getProduct_variant();
    let product = await productVariant.getProduct();
    let product_id = product.product_id;

    let [result] = await Feedback.findAll({
        attributes: [
            [Sequelize.fn('avg', Sequelize.col('rate')), 'avg'],
        ],
        include: { model: Product_Variant, where: { product_id } },
        group: ['product_variant.product_variant_id'] // Add GROUP BY here
    });

    let rating = parseFloat(result.dataValues.avg);
    await product.update({ rating });

    return { message: 'Cập nhật feedback thành công!' };
}


// Lấy thông tin Feedback
let detail = async (customer_id, product_variant_id) => {
    let feedback = await Feedback.findOne({
        attributes: ['feedback_id', 'rate', 'content'],
        where: { user_id: customer_id, product_variant_id }
    });

    if (!feedback) throw new Error('Feedback này không tồn tại');
    return feedback;
}

// Danh sách Feedback
let list = async (product_id) => {
    let feedbackList = await Feedback.findAll({
        attributes: ['rate', 'content', 'created_at'],
        include: [
            {
                model: User,
                include: [
                    { model: Customer_Info, attributes: ['customer_name'] }
                ]
            },
            {
                model: Product_Variant, where: { product_id },
                include: [
                    { model: Colour, attributes: ['colour_name'] },
                    { model: Size, attributes: ['size_name'] },
                ]
            },
        ],
        order: [['created_at', 'DESC']]
    });

    return feedbackList.map((feedback) => {
        return {
            customer: feedback.User.Customer_Info.customer_name,
            rate: feedback.rate,
            colour: feedback.product_variant.Colour.colour_name,
            size: feedback.product_variant.Size.size_name,
            content: feedback.content,
            created_at: feedback.created_at
        };
    });
}

module.exports = {
    create,
    update,
    detail,
    list
};
