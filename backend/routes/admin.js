const express = require("express");
const router = express.Router();

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

router.post("/admin-login", (req, res) => {

    const { username, password } = req.body;

    if (
        username === ADMIN_USERNAME &&
        password === ADMIN_PASSWORD
    ) {
        res.json({
            message: "Login successful"
        });
    } else {
        res.status(401).json({
            message: "Invalid username or password"
        });
    }

});

module.exports = router;