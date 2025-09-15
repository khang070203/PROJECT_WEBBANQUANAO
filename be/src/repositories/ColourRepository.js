const Colour = require("../models/colour");

class ColourRepository {
    async findByName(colour_name) {
        return await Colour.findOne({ where: { colour_name } });
    }

    async create(colourData) {
        return await Colour.create(colourData);
    }

    async getAll() {
        return await Colour.findAll({
            attributes: ["colour_id", "colour_name"],
            raw: true,
        });
    }
}

module.exports = new ColourRepository();
