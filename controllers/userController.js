const mongoose = require("mongoose");
const User = require("../models/user");
const bcrypt = require("bcrypt");

exports.createUser = async (req, res) => {
  const { email, name, password } = req.body || {};
  if (!email || !name || !password) {
    return res.status(400).json({
      success: false,
      message: "Please provide all the required fields",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      name,
      password: hashedPassword,
      role: "user",
      status: true,
    });
    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("name email role status")
      .sort({ name: 1 });
    return res.status(200).json({
      success: true,
      data: users,
      message: "Users fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.blockUsers = async (req, res) => {
  const userId = req.body?.userId;
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid userId",
    });
  }

  try {
    const user = await User.findOne({ _id: userId, role: "user" });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.status = !user.status;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.deleteUsers = async (req, res) => {
  const id = req.body?.id || req.body?.userId;
  if (!id || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid user id",
    });
  }

  try {
    const user = await User.findOneAndDelete({ _id: id, role: "user" });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "User is deleted",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
