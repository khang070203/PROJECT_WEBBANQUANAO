const Colour = require('../models/colour');

let create = async (colour_name) => {
    let colour = await Colour.findOne({ where: { colour_name } });
    if (colour) throw new Error('Tên màu đã tồn tại');

    return await Colour.create({ colour_name });
}

let list = async () => {
    return await Colour.findAll({
        attributes: ['colour_id', 'colour_name'],
        raw: true
    });
}

module.exports = {
    create,
    list
};
