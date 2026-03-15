const express = require("express")

const taskRoutes = (pool) => {
  const router = express.Router()
  const taskController = require("../controllers/taskController")(pool)

  router.get("/", taskController.getTasks)
  router.post("/add", taskController.addTask)

  router.put("/:id", taskController.updateTask)

  router.patch("/:id/status", taskController.updateTaskStatus)

  router.delete("/:id", taskController.deleteTask)
  router.get("/reminders", taskController.getDeadlineReminders)

  return router
}

module.exports = taskRoutes
