const Size = require("../models/size");

class SizeRepository {
    async findByName(size_name) {
        return await Size.findOne({ where: { size_name } });
    }

    async create(sizeData) {
        return await Size.create(sizeData);
    }

    async getAll() {
        return await Size.findAll({
            attributes: ["size_id", "size_name"],
            raw: true,
        });
    }
}

module.exports = new SizeRepository();
