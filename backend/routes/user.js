const express = require("express");
const {
  createUser,
  getAllUsers,
  blockUsers,
  deleteUsers,
} = require("../controllers/userController");
const { auth, authAdmin } = require("../middlewares/auth");
const router = express.Router();

router.use(auth, authAdmin);
router.post("/createUser", createUser);
router.get("/getAllUsers", getAllUsers);
router.post("/blockUser", blockUsers);
router.delete("/deleteUser", deleteUsers);
module.exports = router;
