const Category = require('../models/category');

let createLevel1 = async (title) => {
    if (title === undefined) throw new Error('Trường title không tồn tại');
    
    let category = await Category.findOne({ where: { title } });
    if (category) throw new Error('Tên danh mục đã tồn tại');
    
    return await Category.create({ title });
}

let createLevel2 = async (title, parent_id) => {
    if (title === undefined) throw new Error('Trường title không tồn tại');
    if (parent_id === undefined) throw new Error('Trường parent_id không tồn tại');

    let parentCategory = await Category.findOne({ where: { category_id: parent_id } });
    if (!parentCategory) throw new Error('parent_id đã nhập không tồn tại');

    let category = await Category.findOne({ where: { title: title, level: 2 } });
    if (category) throw new Error('Tên danh mục đã tồn tại');
    
    return await Category.create({ title, level: 2, parent_id });
}

let nestList = async () => {
    let listCategoryLevel1 = await Category.findAll({
        where: { parent_id: null },
        attributes: ['category_id', 'title'],
        raw: true
    });

    let listCategory = [];
    for (let { category_id, title } of listCategoryLevel1) {
        let listCategoryLevel2 = await Category.findAll({
            where: { parent_id: category_id },
            attributes: ['category_id', 'title'],
            raw: true
        });
        let category = { category_id, title, children: listCategoryLevel2 };
        listCategory.push(category);
    }

    return listCategory;
}

let list = async () => {
    let categoryList = await Category.findAll({ raw: true, order: [['level', 'ASC']] })
    categoryList = await Promise.all(categoryList.map(async (category) => {
        let parent
        if (category.parent_id != null) {
            parent = await Category.findOne({ attributes: ['title'], where: { category_id: category.parent_id } });
            return {
                category_id: category.category_id,
                title: category.title,
                level: category.level,
                parent: parent.title
            }
        }
        else {
            return {
                category_id: category.category_id,
                title: category.title,
                level: category.level,
                parent: null
            }
        }
    }));
    return categoryList;
}

let listLevel1 = async () => {
    return await Category.findAll({
        where: { parent_id: null },
        attributes: ['category_id', 'title'],
        raw: true
    });
}

module.exports = {
    createLevel1,
    createLevel2,
    nestList,
    list,
    listLevel1
};
