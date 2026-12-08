const express = require("express");
const {
  loginFunction,
  logoutFunction,
  getCurrentUser,
  updateProfile,
} = require("../controllers/authController");
const { auth } = require("../middlewares/auth");

const router = express.Router();
router.post("/login", loginFunction);
router.post("/logout", logoutFunction);
router.get("/me", auth, getCurrentUser);
router.patch("/me", auth, updateProfile);
module.exports = router;
