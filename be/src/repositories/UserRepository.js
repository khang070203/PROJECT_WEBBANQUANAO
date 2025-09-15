const User = require("../models/user");

class UserRepository {
    async findByEmailAndRole(email, role_id) {
        return await User.findOne({ where: { email, role_id } });
    }

    async findById(user_id) {
        return await User.findByPk(user_id);
    }

    async create(userData) {
        return await User.create(userData);
    }
}

module.exports = new UserRepository();
