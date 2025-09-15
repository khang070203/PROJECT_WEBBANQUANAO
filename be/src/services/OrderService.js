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

let create = async (user_id, customer_name, email, phone_number, address, order_items) => {
    let order_id = orderid.generate().replace(/-/g, "");
    let newOrder = await Order.create({
        user_id,
        order_id,
        customer_name,
        email,
        phone_number,
        address,
        total_product_value: 0,
        delivery_charges: 0,
        total_order_value: 0,
    });

    let total_product_value = 0;
    for (let i = 0; i < order_items.length; i++) {
        let order_item = order_items[i];
        let product_variant = await Product_Variant.findOne({
            attributes: ['product_variant_id', 'quantity', 'state'],
            include: [
                {
                    model: Product, attributes: ['product_id'],
                    include: { model: Product_Price_History, attributes: ['price'], separate: true, order: [['created_at', 'DESC']] }
                },
            ],
            where: { product_variant_id: order_item.product_variant_id }
        });

        if (product_variant == null)
            throw new Error("Sản phẩm này không tồn tại");

        if (product_variant.state !== true)
            throw new Error("Sản phẩm này chưa được mở bán");

        if (order_item.quantity > product_variant.quantity)
            throw new Error("Số lượng sản phẩm không hợp lệ");

        let productVariantPrice = product_variant.Product.Product_Price_Histories[0].price;
        let total_value = productVariantPrice * order_item.quantity;
        let newOrderItem = {
            order_id: newOrder.order_id,
            product_variant_id: product_variant.product_variant_id,
            order_item_index: i,
            price: productVariantPrice,
            quantity: order_item.quantity,
            total_value
        };

        await Order_Item.create(newOrderItem);
        let newProductVariantQuantity = product_variant.quantity - order_item.quantity;
        product_variant.update({ quantity: newProductVariantQuantity });
        total_product_value += total_value;
    }

    let delivery_charges = 20000;
    let total_order_value = total_product_value + delivery_charges;
    newOrder.update({ total_product_value, delivery_charges, total_order_value });
    let state = await Order_State.findOne({ where: { state_id: 1, state_name: "Chờ Xác Nhận" } });
    await newOrder.addOrder_State(state);

    return newOrder;
}

let listAdminSide = async () => {
    let orderList = await Order.findAll({
        attributes: ['order_id', 'total_order_value'],
        include: [
            {
                model: Order_Status_Change_History, where: { state_id: 1 }
            },
        ],
        order: [
            [Order_Status_Change_History, 'created_at', 'DESC']
        ]
    });

    orderList = await Promise.all(orderList.map(async (order) => {
        let stateList = await order.getOrder_States();
        let state = stateList.pop();
        return {
            order_id: order.order_id,
            total_order_value: order.total_order_value,
            state_id: state.state_id,
            state_name: state.state_name,
            created_at: order.Order_Status_Change_Histories[0].created_at
        };
    }));

    return orderList;
}
let listCustomerSide = async (customer_id) => {
    let orderList = await Order.findAll({
        attributes: ['order_id', 'total_order_value', 'user_id'],
        include: [
            {
                model: Order_Status_Change_History, where: { state_id: 1 }
            },
        ],
        where: { user_id: customer_id },
        order: [
            [Order_Status_Change_History, 'created_at', 'DESC']
        ]
    });

    return await Promise.all(orderList.map(async (order) => {
        let productVariantList = await order.getProduct_variants();
        let orderItemList = [];
        for (let productVariant of productVariantList) {
            let product = await productVariant.getProduct();
            let productImages = await productVariant.getProduct_Images();
            let colour = await productVariant.getColour();
            let size = await productVariant.getSize();

            let feedback = await Feedback.findOne({
                where: {
                    user_id: customer_id,
                    product_variant_id: productVariant.product_variant_id
                }
            });
            let hasFeedback = feedback != null;

            let productVariantConverted = {
                product_variant_id: productVariant.product_variant_id,
                name: product.product_name,
                image: productImages[0].path,
                quantity: productVariant.Order_Item.quantity,
                colour: colour.colour_name,
                size: size.size_name,
                price: productVariant.Order_Item.price,
                has_feedback: hasFeedback
            };
            orderItemList.push(productVariantConverted);
        }

        let stateList = await order.getOrder_States();
        let state = stateList.pop();

        return {
            order_id: order.order_id,
            state_id: state.state_id,
            state_name: state.state_name,
            order_items: orderItemList,
            total_order_value: order.total_order_value,
            created_at: order.Order_Status_Change_Histories[0].created_at
        };
    }));
}

let detailCustomerSide = async (customer_id, order_id) => {
    let order = await Order.findOne({ where: { order_id, user_id: customer_id } });
    if (!order) throw new Error('Order này không tồn tại');

    let stateList = await order.getOrder_States();
    let created_at = stateList[0].Order_Status_Change_History.created_at;
    let state = stateList.pop();

    let productVariantList = await order.getProduct_variants();
    let orderItemList = [];
    for (let productVariant of productVariantList) {
        let product = await productVariant.getProduct();
        let colour = await productVariant.getColour();
        let size = await productVariant.getSize();
        orderItemList.push({
            name: product.product_name,
            quantity: productVariant.Order_Item.quantity,
            price: productVariant.Order_Item.price,
            colour: colour.colour_name,
            size: size.size_name,
            total_value: productVariant.Order_Item.total_value
        });
    }

    return {
        order_id: order.order_id,
        state_id: state.state_id,
        state_name: state.state_name,
        created_at,
        order_items: orderItemList,
        total_product_value: order.total_product_value,
        delivery_charges: order.delivery_charges,
        total_order_value: order.total_order_value,
        customer_name: order.customer_name,
        email: order.email,
        phone_number: order.phone_number,
        address: order.address
    };
}

let detailAdminSide = async (order_id) => {
    let order = await Order.findOne({ where: { order_id } });
    if (!order) throw new Error('Order này không tồn tại');

    let stateList = await order.getOrder_States();
    let orderHistories = stateList.map((state) => {
        return {
            state_name: state.state_name,
            created_at: state.Order_Status_Change_History.created_at
        };
    });
    let created_at = stateList[0].Order_Status_Change_History.created_at;
    let state = stateList.pop();

    let productVariantList = await order.getProduct_variants();
    let orderItemList = [];
    for (let productVariant of productVariantList) {
        let product = await productVariant.getProduct();
        let colour = await productVariant.getColour();
        let size = await productVariant.getSize();
        orderItemList.push({
            name: product.product_name,
            quantity: productVariant.Order_Item.quantity,
            price: productVariant.Order_Item.price,
            colour: colour.colour_name,
            size: size.size_name,
            total_value: productVariant.Order_Item.total_value
        });
    }

    return {
        order_id: order.order_id,
        state_id: state.state_id,
        state_name: state.state_name,
        created_at,
        order_items: orderItemList,
        total_product_value: order.total_product_value,
        delivery_charges: order.delivery_charges,
        total_order_value: order.total_order_value,
        order_histories: orderHistories,
        customer_name: order.customer_name,
        email: order.email,
        phone_number: order.phone_number,
        address: order.address
    };
}

let changeStatus = async (order_id, state_id) => {
    try {
        let order = await Order.findOne({ where: { order_id } });
        if (!order) throw new Error('Order này không tồn tại');

        let stateList = await order.getOrder_Status_Change_Histories();

        // Xử lý chuyển đơn hàng sang trạng thái "Đã xác nhận"
        if (state_id === 2) {
            if (stateList.some(state => state.state_id === 1)) {
                let state = await Order_State.findOne({ where: { state_id: 2 } });
                return await order.addOrder_State(state);
            }
            throw new Error("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Đang vận chuyển"
        if (state_id === 3) {
            if (stateList.some(state => state.state_id === 2)) {
                let state = await Order_State.findOne({ where: { state_id: 3 } });
                return await order.addOrder_State(state);
            }
            throw new Error("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Đã giao"
        if (state_id === 4) {
            if (stateList.some(state => state.state_id === 3)) {
                let productVariantList = await order.getProduct_variants();
                for (let productVariant of productVariantList) {
                    let product = await productVariant.getProduct();
                    let oldSold = product.sold;
                    let quantity = productVariant.Order_Item.quantity;
                    let newSold = oldSold + quantity;
                    await product.update({ sold: newSold });
                }
                let state = await Order_State.findOne({ where: { state_id: 4 } });
                return await order.addOrder_State(state);
            }
            throw new Error("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Đã hủy"
        if (state_id === 5) {
            if (stateList.some(state => state.state_id === 1) && !stateList.some(state => state.state_id === 4 || state.state_id === 6)) {
                let state = await Order_State.findOne({ where: { state_id: 5 } });
                return await order.addOrder_State(state);
            }
            throw new Error("Đơn hàng không hợp lệ");
        }

        // Xử lý chuyển đơn hàng sang trạng thái "Hủy bởi shop"
        if (state_id === 6) {
            if (stateList.some(state => state.state_id === 1) && !stateList.some(state => state.state_id === 4 || state.state_id === 5)) {
                let state = await Order_State.findOne({ where: { state_id: 6 } });
                return await order.addOrder_State(state);
            }
            throw new Error("Đơn hàng không hợp lệ");
        }

        // throw new Error("state_id không hợp lệ");
    } catch (err) {
        console.error(err);
        throw new Error("Đã xảy ra lỗi khi thay đổi trạng thái đơn hàng: " + err.message);
    }
}


module.exports = {
    create,
    listAdminSide,
    listCustomerSide,
    detailCustomerSide,
    detailAdminSide,
    changeStatus
};
