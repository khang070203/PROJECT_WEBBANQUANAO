const express = require("express");
const router = express.Router();
const CategoryHandler = require("../handlers/CategoryHandler");

router.post("/create-level1", CategoryHandler.createLevel1);
router.post("/create-level2", CategoryHandler.createLevel2);
router.get("/nest-list", CategoryHandler.nestList);
router.get("/list", CategoryHandler.list);
router.get("/list-level1", CategoryHandler.listLevel1);

module.exports = router;
