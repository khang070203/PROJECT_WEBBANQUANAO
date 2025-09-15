const categoryService = require('../services/CategoryService');

let createLevel1 = async (req, res, next) => {
    try {
        let title = req.body.title;
        let newCategory = await categoryService.createLevel1(title);
        res.send(newCategory);
    } catch (err) {
        console.log(err);
        res.status(500).send('Gặp lỗi khi tải dữ liệu vui lòng thử lại');
    }
}

let createLevel2 = async (req, res, next) => {
    try {
        let { title, parent_id } = req.body;
        let newCategory = await categoryService.createLevel2(title, parent_id);
        res.send(newCategory);
    } catch (err) {
        console.log(err);
        res.status(500).send('Gặp lỗi khi tải dữ liệu vui lòng thử lại');
    }
}

let nestList = async (req, res, next) => {
    try {
        let listCategory = await categoryService.nestList();
        res.send(listCategory);
    } catch (err) {
        console.log(err);
        res.status(500).send('Gặp lỗi khi tải dữ liệu vui lòng thử lại');
    }
}

let list = async (req, res, next) => {
    try {
        let categoryList = await categoryService.list();
        res.send(categoryList);
    } catch (err) {
        console.log(err);
        res.status(500).send('Gặp lỗi khi tải dữ liệu vui lòng thử lại');
    }
}

let listLevel1 = async (req, res, next) => {
    try {
        let categories = await categoryService.listLevel1();
        res.send(categories);
    } catch (err) {
        console.log(err);
        res.status(500).send('Gặp lỗi khi tải dữ liệu vui lòng thử lại');
    }
}

module.exports = {
    createLevel1,
    createLevel2,
    nestList,
    list,
    listLevel1
};
