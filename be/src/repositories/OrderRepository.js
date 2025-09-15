const { Op } = require("sequelize");
const Order = require("../models/order");
const Order_Item = require("../models/order_item");
const Order_State = require("../models/order_state");
const Order_Status_Change_History = require("../models/order_status_change_history");
const Product_Variant = require("../models/product_variant");
const Product = require("../models/product");
const User = require("../models/user");
const Feedback = require("../models/feedback");

class OrderRepository {
    async createOrder(orderData) {
        return await Order.create(orderData);
    }

    async createOrderItem(orderItemData) {
        return await Order_Item.create(orderItemData);
    }

    async findById(order_id) {
        return await Order.findOne({ where: { order_id } });
    }

    async findAllOrdersAdmin() {
        return await Order.findAll({
            attributes: ["order_id", "total_order_value"],
            include: [{ model: Order_Status_Change_History, where: { state_id: 1 } }],
            order: [[Order_Status_Change_History, "created_at", "DESC"]],
        });
    }

    async findOrdersByCustomer(user_id) {
        return await Order.findAll({
            attributes: ["order_id", "total_order_value"],
            where: { user_id },
            include: [{ model: Order_Status_Change_History, where: { state_id: 1 } }],
            order: [[Order_Status_Change_History, "created_at", "DESC"]],
        });
    }

    async findOrderItems(order_id) {
        return await Order_Item.findAll({
            where: { order_id },
            include: [
                {
                    model: Product_Variant,
                    include: [
                        { model: Product, attributes: ["product_name"] },
                        { model: Feedback, attributes: ["id"], required: false },
                    ],
                },
            ],
        });
    }

    async updateOrder(order_id, updateData) {
        return await Order.update(updateData, { where: { order_id } });
    }

    async addOrderState(order, state_id) {
        let state = await Order_State.findOne({ where: { state_id } });
        return await order.addOrder_State(state);
    }
}

module.exports = new OrderRepository();
