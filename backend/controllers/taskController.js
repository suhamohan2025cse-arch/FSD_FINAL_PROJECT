const mongoose = require("mongoose");
const User = require("../models/user");
const Task = require("../models/tasks");

const taskStatuses = ["pending", "in-progress", "completed"];
const taskPriorities = ["low", "medium", "high"];

exports.createTask = async (req, res) => {
  try {
    const body = req.body || {};
    const title = body.title || body.taskName;
    const description = body.description || body.taskDescription;
    const assignedTo = body.assignedTo || body.assignTo;
    const { priority } = body;

    if (!title || !description || !priority || !assignedTo) {
      return res.status(400).json({
        success: false,
        message: "Please provide all the required fields",
      });
    }
    if (!taskPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be low, medium, or high",
      });
    }
    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid assignedTo user id",
      });
    }

    const assignee = await User.findById(assignedTo);
    if (!assignee) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    if (assignee.status === false) {
      return res.status(400).json({
        success: false,
        message: "User is inactive",
      });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      assignedTo,
      assignedBy: req.user._id,
    });
    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getTask = async (req, res) => {
  try {
    const filter = req.user.role === "admin"
      ? { assignedBy: req.user._id }
      : { assignedTo: req.user._id };
    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: tasks,
      message: "Tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const id = req.params.id || req.body?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid task id",
      });
    }

    const task = await Task.findOneAndDelete({
      _id: id,
      assignedBy: req.user._id,
    });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.updateTaskStatus = async (req, res) => {
  const status = req.body?.status;
  if (!taskStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be pending, in-progress, or completed",
    });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid task id",
    });
  }

  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, assignedTo: req.user._id },
      { status },
      { new: true, runValidators: true },
    );
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      data: task,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getAllTaskStats = async (req, res) => {
  try {
    const taskOwnerFilter = req.user.role === "admin"
      ? { assignedBy: req.user._id }
      : { assignedTo: req.user._id };
    const [totalTasks, totalPendingTasks, totalInProgressTasks, totalCompletedTasks] =
      await Promise.all([
        Task.countDocuments(taskOwnerFilter),
        Task.countDocuments({ ...taskOwnerFilter, status: "pending" }),
        Task.countDocuments({ ...taskOwnerFilter, status: "in-progress" }),
        Task.countDocuments({ ...taskOwnerFilter, status: "completed" }),
      ]);

    return res.status(200).json({
      success: true,
      data: {
        totalTasks,
        totalPendingTasks,
        totalInProgressTasks,
        totalCompletedTasks,
      },
      message: "Task stats fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getRecentTasks = async (req, res) => {
  try {
    const filter = req.user.role === "admin"
      ? { assignedBy: req.user._id }
      : { assignedTo: req.user._id };
    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      data: tasks,
      message: "Recent tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.filterTasksByStatus = async (req, res) => {
  const { status } = req.params;
  if (!taskStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be pending, in-progress, or completed",
    });
  }

  try {
    const filter = req.user.role === "admin"
      ? { assignedBy: req.user._id, status }
      : { assignedTo: req.user._id, status };
    const tasks = await Task.find(filter).populate("assignedTo", "name email");
    return res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.filterTasksByPriority = async (req, res) => {
  const { priority } = req.query;
  if (!taskPriorities.includes(priority)) {
    return res.status(400).json({
      success: false,
      message: "Priority must be low, medium, or high",
    });
  }

  try {
    const filter = req.user.role === "admin"
      ? { assignedBy: req.user._id, priority }
      : { assignedTo: req.user._id, priority };
    const tasks = await Task.find(filter).populate("assignedTo", "name email");
    return res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
