const Size = require('../models/size');

let create = async (size_name) => {
    let size = await Size.findOne({ where: { size_name } });
    if (size) throw new Error('Tên size đã tồn tại');

    return await Size.create({ size_name });
}

let list = async () => {
    return await Size.findAll({
        attributes: ['size_id', 'size_name'],
        raw: true
    });
}

module.exports = {
    create,
    list
};
