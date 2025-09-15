const sizeService = require('../services/sizeService');

let create = async (req, res, next) => {
    let size_name = req.body.size_name;
    if (size_name === undefined) return res.status(400).send('Trường tên size không tồn tại');
    
    try {
        let newSize = await sizeService.create(size_name);
        res.send(newSize);
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message); // Trả về thông báo lỗi chi tiết
    }
}

let list = async (req, res, next) => {
    try {
        let sizes = await sizeService.list();
        res.send(sizes);
    } catch (err) {
        console.log(err);
        res.status(500).send('Có lỗi trong quá trình lấy dữ liệu size');
    }
}

module.exports = {
    create,
    list
};
