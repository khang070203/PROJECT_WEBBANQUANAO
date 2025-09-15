const colourService = require('../services/ColourService');

let create = async (req, res, next) => {
    let colour_name = req.body.colour_name;
    if (colour_name === undefined) return res.status(400).send('Trường tên màu không tồn tại');
    
    try {
        let newColour = await colourService.create(colour_name);
        res.send(newColour);
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);  // Gửi lỗi với thông báo phù hợp
    }
}

let list = async (req, res, next) => {
    try {
        let colours = await colourService.list();
        res.send(colours);
    } catch (err) {
        console.log(err);
        res.status(500).send('Có lỗi trong quá trình lấy dữ liệu màu sắc');
    }
}

module.exports = {
    create,
    list
};
