const Customer_Info = require("../models/customer_info");

class CustomerInfoRepository {
    async create(customerData) {
        return await Customer_Info.create(customerData);
    }

    async update(user_id, customerData) {
        return await Customer_Info.update(customerData, { where: { user_id } });
    }

    async findByUserId(user_id) {
        return await Customer_Info.findOne({ where: { user_id } });
    }
}

module.exports = new CustomerInfoRepository();
