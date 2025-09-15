const express = require("express");
const router = express.Router();
const ColourHandler = require("../handlers/ColourHandler");

router.post("/create", ColourHandler.create);
router.get("/list", ColourHandler.list);

module.exports = router;
