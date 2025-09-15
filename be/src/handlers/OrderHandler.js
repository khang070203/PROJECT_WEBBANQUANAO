const orderid = require('order-id')('key');

const Order = require('../models/order');
const User = require('../models/user');
const Order_State = require('../models/order_state');
const Product_Variant = require('../models/product_variant');
const Product = require('../models/product');
const Product_Price_History = require('../models/product_price_history');
const Order_Item = require('../models/order_item');
const Feedback = require('../models/feedback');
const Order_Status_Change_History = require('../models/order_status_change_history');
const orderService = require('../services/OrderService');

let create = async (req, res, next) => {
    const user_id = req.token.customer_id;
    if (!user_id) return res.status(400).send({ message: 'Access Token không hợp lệ' });

    const { customer_name, email, phone_number, address, order_items } = req.body;

    if (!customer_name || !email || !phone_number || !address || !order_items) {
        return res.status(400).send({ message: 'Trường dữ liệu không hợp lệ' });
    }

    try {
        const newOrder = await orderService.create(user_id, customer_name, email, phone_number, address, order_items);
        res.send(newOrder);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tạo đơn hàng vui lòng thử lại' });
    }
}

let listAdminSide = async (req, res, next) => {
    try {
        const orderList = await orderService.listAdminSide();
        res.send(orderList);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let listCustomerSide = async (req, res, next) => {
    const customer_id = req.token.customer_id;

    if (!customer_id) {
        return res.status(400).send({ message: 'Access Token không hợp lệ' });
    }

    try {
        const orderList = await orderService.listCustomerSide(customer_id);
        res.send(orderList);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let detailCustomerSide = async (req, res, next) => {
    const customer_id = req.token.customer_id;
    const { order_id } = req.params;

    if (!customer_id) {
        return res.status(400).send({ message: 'Access Token không hợp lệ' });
    }

    try {
        const orderDetail = await orderService.detailCustomerSide(customer_id, order_id);
        res.send(orderDetail);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let detailAdminSide = async (req, res, next) => {
    const order_id = req.params.order_id;
    if (!order_id) return res.status(400).send({ message: 'Trường order_id không tồn tại' });

    try {
        const orderDetail = await orderService.detailAdminSide(order_id);
        res.send(orderDetail);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Gặp lỗi khi tải dữ liệu vui lòng thử lại' });
    }
}

let changeStatus = async (req, res, next) => {
    let order_id = req.params.order_id;
    if (order_id === undefined) return res.status(400).send('Trường order_id không tồn tại');
    let state_id = req.params.state_id;
    if (state_id === undefined) return res.status(400).send('Trường state_id không tồn tại');
    let order;
    try {
        order = await Order.findOne({ where: { order_id } });
        if (order == null) return res.status(400).send('Order này không tồn tại');
    } catch (err) {
        console.log(err);
        return res.status(500).send('Gặp lỗi khi tạo đơn hàng vui lòng thử lại');
    }

    try {
        // Xử lý chuyển đơn hàng sang trạng thái "Đã xác nhận"
        if (state_id == 2) {
            let stateList = await order.getOrder_Status_Change_Histories();
            const even = (state) => state.state_id == 1;
            // Kiểm tra xem đơn hàng có tồn tại trạng thái "Chờ xác nhận" hay không?
            if (stateList.some(even)) {
                let state = await Order_State.findOne({ where: { state_id: 2 } });
                let newState = await order.addOrder_State(state);
                return res.send(newState);
            } else return res.send("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Đang vận chuyển"
        if (state_id == 3) {
            let stateList = await order.getOrder_Status_Change_Histories();
            const even = (state) => state.state_id == 2;
            // Kiểm tra xem đơn hàng có tồn tại trạng thái "Đã xác nhận" hay không?
            if (stateList.some(even)) {
                let state = await Order_State.findOne({ where: { state_id: 3 } });
                let newState = await order.addOrder_State(state);
                return res.send(newState);
            } else return res.send("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Đã giao"
        if (state_id == 4) {
            let stateList = await order.getOrder_Status_Change_Histories();
            const even = (state) => state.state_id == 3;
            // Kiểm tra xem đơn hàng có tồn tại trạng thái "Đang vận chuyển" hay không?
            if (stateList.some(even)) {
                let productVariantList = await order.getProduct_variants();
                for (let productVariant of productVariantList) {
                    let product = await productVariant.getProduct();
                    let oldSold = product.sold;
                    let quantity = productVariant.Order_Item.quantity;
                    let newSold = oldSold + quantity;
                    await product.update({ sold: newSold })
                }
                let state = await Order_State.findOne({ where: { state_id: 4 } });
                let newState = await order.addOrder_State(state);
                return res.send(newState);
            } else return res.send("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Đã hủy"
        if (state_id == 5) {
            let stateList = await order.getOrder_Status_Change_Histories();
            const even = (state) => state.state_id == 1;
            const lastIndex = stateList.length - 1;
            // Kiểm tra xem đơn hàng có tồn tại trạng thái "Chờ xác nhận" và 
            // không có trạng thái "Đã giao" và "Hủy bởi shop" là trạng thái cuối cùng hay không?
            if (stateList.some(even) && stateList[lastIndex].state_id != 4 && stateList[lastIndex].state_id != 6) {
                let state = await Order_State.findOne({ where: { state_id: 5 } });
                let newState = await order.addOrder_State(state);
                return res.send(newState);
            } else return res.send("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Hủy bởi shop"
        if (state_id == 6) {
            let stateList = await order.getOrder_Status_Change_Histories();
            const even = (state) => state.state_id == 1;
            const lastIndex = stateList.length - 1;
            // Kiểm tra xem đơn hàng có tồn tại trạng thái "Chờ xác nhận" và 
            // không có trạng thái "Đã giao" và "Đã hủy" là trạng thái cuối cùng hay không?
            if (stateList.some(even) && stateList[lastIndex].state_id != 4 && stateList[lastIndex].state_id != 5) {
                let state = await Order_State.findOne({ where: { state_id: 6 } });
                let newState = await order.addOrder_State(state);
                return res.send(newState);
            } else return res.send("Đơn hàng không hợp lệ");
        }

        res.send("state_id không hợp lệ");
    } catch (err) {
        console.log(err);
        return res.status(500).send('Gặp lỗi khi tải dữ liệu vui lòng thử lại');
    }
}

module.exports = {
    create,
    listAdminSide,
    listCustomerSide,
    detailCustomerSide,
    detailAdminSide,
    changeStatus
}
