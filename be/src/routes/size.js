const express = require("express");
const router = express.Router();
const SizeHandler = require("../handlers/SizeHandler");

router.post("/create", SizeHandler.create);
router.get("/list", SizeHandler.list);

module.exports = router;
