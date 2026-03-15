const express = require("express")

const scheduleRoutes = (pool) => {
  const router = express.Router()
  const scheduleController = require("../controllers/scheduleController")(pool)
  const multer = require("multer")
  const upload = multer({ storage: multer.memoryStorage() })


  // schedules CRUD
  router.get("/", scheduleController.getSchedules)
  router.post("/add", scheduleController.addSchedule)
  router.put("/:id", scheduleController.updateSchedule)
  router.delete("/:id", scheduleController.deleteSchedule)

  router.post("/import/excel", upload.single("file"), scheduleController.importSchedulesFromExcel)

  router.patch("/:id/grade", scheduleController.setScheduleGrade)
  router.get("/cpa", scheduleController.getCPA)

  return router
}

module.exports = scheduleRoutes
