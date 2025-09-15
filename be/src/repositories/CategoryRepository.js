const Category = require("../models/category");

class CategoryRepository {
    async findByTitle(title, level = null) {
        const whereCondition = level ? { title, level } : { title };
        return await Category.findOne({ where: whereCondition });
    }

    async findById(categoryId) {
        return await Category.findByPk(categoryId);
    }

    async create(data) {
        return await Category.create(data);
    }

    async getAllOrdered() {
        return await Category.findAll({ raw: true, order: [["level", "ASC"]] });
    }

    async getAllByParentId(parentId) {
        return await Category.findAll({
            where: { parent_id: parentId },
            attributes: ["category_id", "title"],
            raw: true,
        });
    }

    async getAllLevel1() {
        return await Category.findAll({
            where: { parent_id: null },
            attributes: ["category_id", "title"],
            raw: true,
        });
    }
}

module.exports = new CategoryRepository();
