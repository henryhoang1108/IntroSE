const express = require("express")

const examRoutes = (pool) => {
  const router = express.Router()
  const examController = require("../controllers/examController")(pool)

  router.get("/", examController.getExams)
  router.get("/today", examController.getTodayExams)

  router.post("/add", examController.addExam)
  router.put("/:id", examController.updateExam)
  router.delete("/:id", examController.deleteExam)

  return router
}

module.exports = examRoutes
