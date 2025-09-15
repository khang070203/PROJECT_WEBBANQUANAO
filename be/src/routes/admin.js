const express = require("express");
const router = express.Router();
const AuthHandler = require("../handlers/AuthHandler"); // Ensure the path is correct

router.post("/register", AuthHandler.register);
router.post("/login", AuthHandler.login);

module.exports = router;
