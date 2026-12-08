const express = require("express");
const upload = require("../config/upload");
const user = require("../controllers/UserController");

const router = express.Router();

router.post("/user/login", user.login);
router.post("/user/register", user.register);

router.get("/user", user.getAllUsers);
router.get("/user/search", user.searchUsers); // phải đứng trước /user/:id
router.get("/user/:id", user.getUserById);
router.put("/user/update/:id", upload.single("avatar"), user.updateUser);
router.delete("/user/delete/:id", user.deleteUser);

module.exports = router;
