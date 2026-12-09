const express = require("express");
const {
  createTask,
  getTask,
  deleteTask,
  getAllTaskStats,
  getRecentTasks,
  filterTasksByStatus,
  filterTasksByPriority,
  updateTaskStatus,
} = require("../controllers/taskController");
const { auth, authAdmin } = require("../middlewares/auth");
const router = express.Router();

router.post("/createTask", auth, authAdmin, createTask);
router.get("/getAllTasks", auth, getTask);
router.delete("/deleteTask", auth, authAdmin, deleteTask);
router.get("/getAllTaskStats", auth, getAllTaskStats);
router.get("/getRecentTasks", auth, getRecentTasks);
router.get("/status/:status", auth, filterTasksByStatus);
router.get("/tasksByPriority", auth, filterTasksByPriority);
router.patch("/:id/status", auth, updateTaskStatus);
module.exports = router;
