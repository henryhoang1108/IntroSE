const XLSX = require("xlsx")

const scheduleController = (pool) => {
  const norm = (v) => String(v ?? "").trim()
  const lower = (v) => norm(v).toLowerCase()
  const toISODate = (d) => String(d ?? "").slice(0, 10) // yyyy-mm-dd

  const timeOverlap = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && aEnd > bStart
  const dateOverlap = (aStart, aEnd, bStart, bEnd) => aStart <= bEnd && aEnd >= bStart

  const isExpired = (endDateStr) => {
    if (!endDateStr) return false
    const end = new Date(toISODate(endDateStr))
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return end < today
  }

  const getLetterAnd4 = (score10) => {
    if (score10 <= 3.9) return { letter: "F", gpa4: 0 }
    if (score10 <= 4.9) return { letter: "D", gpa4: 1.0 }
    if (score10 <= 5.4) return { letter: "D+", gpa4: 1.5 }
    if (score10 <= 6.4) return { letter: "C", gpa4: 2.0 }
    if (score10 <= 6.9) return { letter: "C+", gpa4: 2.5 }
    if (score10 <= 7.9) return { letter: "B", gpa4: 3.0 }
    if (score10 <= 8.4) return { letter: "B+", gpa4: 3.5 }
    if (score10 <= 9.4) return { letter: "A", gpa4: 4.0 }
    return { letter: "A+", gpa4: 4.0 }
  }

  const round2 = (n) => Math.round(n * 100) / 100

  const normalizeExcelDate = (val) => {
    if (val === null || val === undefined || val === "") return ""

    if (val instanceof Date && !Number.isNaN(val.getTime())) {
      const yyyy = val.getUTCFullYear()
      const mm = String(val.getUTCMonth() + 1).padStart(2, "0")
      const dd = String(val.getUTCDate()).padStart(2, "0")
      return `${yyyy}-${mm}-${dd}`
    }

    if (typeof val === "number") {
      const nearestInt = Math.round(val)
      const serial = Math.abs(val - nearestInt) < 1e-6 ? nearestInt : val
      const d = XLSX.SSF.parse_date_code(serial)
      if (d && d.y && d.m && d.d) {
        const yyyy = d.y
        const mm = String(d.m).padStart(2, "0")
        const dd = String(d.d).padStart(2, "0")
        return `${yyyy}-${mm}-${dd}`
      }
      return ""
    }

    const s = String(val).trim()
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
    if (/^\d{4}\/\d{2}\/\d{2}/.test(s)) return s.replaceAll("/", "-").slice(0, 10)

    return ""
  }
  // Excel time parsing
  const normalizeExcelTime = (val) => {
    if (val === null || val === undefined || val === "") return ""

    if (typeof val === "number") {
      const d = XLSX.SSF.parse_date_code(val)
      if (d && Number.isFinite(d.H) && Number.isFinite(d.M)) {
        const hh = String(d.H).padStart(2, "0")
        const mm = String(d.M).padStart(2, "0")
        return `${hh}:${mm}`
      }
      return ""
    }

    if (val instanceof Date && !Number.isNaN(val.getTime())) {
      const hh = String(val.getHours()).padStart(2, "0")
      const mm = String(val.getMinutes()).padStart(2, "0")
      return `${hh}:${mm}`
    }

    const s = String(val).trim()

    const ampm = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
    if (ampm) {
      let h = Number(ampm[1])
      const m = Number(ampm[2])
      const ap = ampm[3].toUpperCase()
      if (ap === "PM" && h < 12) h += 12
      if (ap === "AM" && h === 12) h = 0
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
    }

    const hm = s.match(/^(\d{1,2}):(\d{2})/)
    if (hm) {
      const h = String(Number(hm[1])).padStart(2, "0")
      const m = hm[2]
      return `${h}:${m}`
    }

    return ""
  }

  // Conflict rules
  const checkConflicts = async (conn, payload, excludeId = null) => {
    const { user_id, subject_code, day_of_week, start_time, end_time, room, start_date, end_date } = payload

    const [rows] = await conn.execute(
      `
      SELECT *
      FROM schedules
      WHERE user_id = ?
        ${excludeId ? "AND id <> ?" : ""}
        AND start_date <= ?
        AND end_date >= ?
      `,
      excludeId ? [user_id, excludeId, end_date, start_date] : [user_id, end_date, start_date]
    )

    for (const s of rows) {
      if (lower(s.subject_code) === lower(subject_code) && dateOverlap(start_date, end_date, s.start_date, s.end_date)) {
        return { ok: false, error: `Môn "${subject_code}" đã tồn tại trong kỳ học bị chồng lấn (trùng môn trong kỳ).` }
      }
    }

    const sameDay = rows.filter((s) => lower(s.day_of_week) === lower(day_of_week))

    for (const s of sameDay) {
      if (timeOverlap(start_time, end_time, s.start_time, s.end_time)) {
        return { ok: false, error: `Ngày "${day_of_week}" bị trùng khung giờ (${start_time} - ${end_time}).` }
      }
    }

    if (norm(room)) {
      for (const s of sameDay) {
        if (!timeOverlap(start_time, end_time, s.start_time, s.end_time)) continue
        if (lower(s.room || "") === lower(room)) {
          return { ok: false, error: `Phòng "${room}" đã có môn khác trong khung giờ (${day_of_week}, ${start_time} - ${end_time}).` }
        }
      }
    }

    return { ok: true }
  }
  // CRUD schedules
  const getSchedules = async (req, res) => {
    const { user_id } = req.query
    if (!user_id) return res.status(400).json({ error: "user_id required" })

    try {
      const conn = await pool.getConnection()
      const [schedules] = await conn.execute(
        `
        SELECT *
        FROM schedules
        WHERE user_id = ?
        ORDER BY end_date DESC, FIELD(day_of_week,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'), start_time ASC
        `,
        [user_id]
      )
      conn.release()
      return res.json(schedules)
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to fetch schedules" })
    }
  }

  const addSchedule = async (req, res) => {
    const {
      user_id,
      subject_code,
      subject_name,
      day_of_week,
      start_time,
      end_time,
      room,
      instructor,
      start_date,
      end_date,
    } = req.body

    if (!user_id || !subject_code || !subject_name || !day_of_week || !start_time || !end_time || !start_date || !end_date) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    try {
      const conn = await pool.getConnection()
      const conflict = await checkConflicts(conn, {
        user_id,
        subject_code,
        day_of_week,
        start_time,
        end_time,
        room,
        start_date,
        end_date,
      })

      if (!conflict.ok) {
        conn.release()
        return res.status(400).json({ error: conflict.error })
      }

      const [result] = await conn.execute(
        `
        INSERT INTO schedules
        (user_id, subject_code, subject_name, day_of_week, start_time, end_time, room, instructor, start_date, end_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          user_id,
          norm(subject_code),
          norm(subject_name),
          day_of_week,
          start_time,
          end_time,
          room || null,
          instructor || null,
          start_date,
          end_date,
        ]
      )

      conn.release()
      return res.json({ id: result.insertId, message: "Schedule added" })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to add schedule" })
    }
  }

  const updateSchedule = async (req, res) => {
    const { id } = req.params
    const {
      user_id,
      subject_code,
      subject_name,
      day_of_week,
      start_time,
      end_time,
      room,
      instructor,
      start_date,
      end_date,
    } = req.body

    if (!user_id) return res.status(400).json({ error: "Missing user_id" })
    if (!subject_code || !subject_name || !day_of_week || !start_time || !end_time || !start_date || !end_date) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    try {
      const conn = await pool.getConnection()
      const conflict = await checkConflicts(
        conn,
        { user_id, subject_code, day_of_week, start_time, end_time, room, start_date, end_date },
        id
      )
      if (!conflict.ok) {
        conn.release()
        return res.status(400).json({ error: conflict.error })
      }

      const [result] = await conn.execute(
        `
        UPDATE schedules
        SET subject_code=?, subject_name=?, day_of_week=?, start_time=?, end_time=?, room=?, instructor=?, start_date=?, end_date=?
        WHERE id=? AND user_id=?
        `,
        [
          norm(subject_code),
          norm(subject_name),
          day_of_week,
          start_time,
          end_time,
          room || null,
          instructor || null,
          start_date,
          end_date,
          id,
          user_id,
        ]
      )

      conn.release()
      if (result.affectedRows === 0) return res.status(404).json({ error: "Schedule not found" })
      return res.json({ message: "Schedule updated" })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to update schedule" })
    }
  }

  const deleteSchedule = async (req, res) => {
    const { id } = req.params
    try {
      const conn = await pool.getConnection()
      const [result] = await conn.execute("DELETE FROM schedules WHERE id = ?", [id])
      conn.release()
      if (result.affectedRows === 0) return res.status(404).json({ error: "Schedule not found" })
      return res.json({ message: "Schedule deleted" })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to delete schedule" })
    }
  }

  const setScheduleGrade = async (req, res) => {
    const { id } = req.params
    const { user_id, subject_code, credits, process_score, final_score, process_weight } = req.body

    if (!user_id) return res.status(400).json({ error: "Missing user_id" })
    if (!subject_code) return res.status(400).json({ error: "Missing subject_code" })

    const c = Number(credits)
    const ps = Number(process_score)
    const fs = Number(final_score)
    const pw = Number(process_weight)

    if (!Number.isFinite(c) || c <= 0) return res.status(400).json({ error: "Invalid credits" })
    if (!Number.isFinite(ps) || ps < 3) return res.status(400).json({ error: "process_score must be >= 3" })
    if (!Number.isFinite(fs) || fs < 3) return res.status(400).json({ error: "final_score must be >= 3" })

    if (!Number.isFinite(pw) || pw < 0.25 || pw > 0.5) {
      return res.status(400).json({ error: "process_weight must be in [0.25, 0.5]" })
    }

    const fw = 1 - pw
    if (fw < 0.5 || fw > 0.75) {
      return res.status(400).json({ error: "final_weight (1 - process_weight) must be in [0.5, 0.75]" })
    }

    let score10 = ps * pw + fs * fw
    score10 = Math.max(0, Math.min(10, score10))
    const score10Rounded = round2(score10)

    const { letter, gpa4 } = getLetterAnd4(score10Rounded)

    let conn
    try {
      conn = await pool.getConnection()
      await conn.beginTransaction()

      const [rows] = await conn.execute("SELECT * FROM schedules WHERE id=? AND user_id=?", [id, user_id])
      if (!rows.length) {
        await conn.rollback()
        conn.release()
        return res.status(404).json({ error: "Schedule not found" })
      }

      const sch = rows[0]
      if (!isExpired(sch.end_date)) {
        await conn.rollback()
        conn.release()
        return res.status(400).json({ error: "Only allow grading when the subject semester is ended (expired)." })
      }

      await conn.execute(
        `
        UPDATE schedules
        SET subject_code=?,
            credits=?,
            process_score=?,
            final_score=?,
            process_weight=?,
            final_weight=?,
            score10=?,
            score4=?,
            letter_grade=?
        WHERE id=? AND user_id=?
        `,
        [
          norm(subject_code),
          c,
          ps,
          fs,
          pw,
          fw,
          score10Rounded,
          gpa4,
          letter,
          id,
          user_id,
        ]
      )

      await conn.commit()
      conn.release()

      return res.json({
        message: "Grade saved",
        score10: score10Rounded,
        score4: gpa4,
        letter_grade: letter,
        process_weight: pw,
        final_weight: fw,
      })
    } catch (e) {
      try {
        if (conn) await conn.rollback()
      } catch {}
      if (conn) conn.release()
      console.error(e)
      return res.status(500).json({ error: "Failed to save grade" })
    }
  }
  // Returns: { current_cpa, series: [{semester_key, start_date, end_date, cpa, totalCredits, countedSubjects}] }
  const getCPA = async (req, res) => {
    const { user_id } = req.query
    if (!user_id) return res.status(400).json({ error: "user_id required" })

    try {
      const conn = await pool.getConnection()

      // Pull all schedules (including retakes) with grade info
      const [rows] = await conn.execute(
        `
        SELECT id, user_id, subject_code, subject_name, start_date, end_date,
               credits, score4, score10, letter_grade
        FROM schedules
        WHERE user_id = ?
          AND subject_code IS NOT NULL
          AND subject_code <> ''
          AND credits IS NOT NULL
          AND credits > 0
          AND score4 IS NOT NULL
          AND end_date IS NOT NULL
        ORDER BY end_date ASC
        `,
        [user_id]
      )

      conn.release()

      // Build semesters (distinct by start_date + end_date)
      const semMap = new Map()
      for (const r of rows) {
        const sd = toISODate(r.start_date)
        const ed = toISODate(r.end_date)
        const key = `${sd}__${ed}`
        if (!semMap.has(key)) semMap.set(key, { key, start_date: sd, end_date: ed, items: [] })
        semMap.get(key).items.push(r)
      }

      const semesters = Array.from(semMap.values()).sort((a, b) => {
        const ea = new Date(a.end_date).getTime()
        const eb = new Date(b.end_date).getTime()
        if (ea !== eb) return ea - eb
        return new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
      })

      // Cumulative best-attempt map by subject_code
      // value: { score4, credits, end_ts }
      const bestByCode = new Map()

      const series = []

      for (const sem of semesters) {
        // Update best attempts using items in this semester
        for (const it of sem.items) {
          const code = norm(it.subject_code).toUpperCase()
          const score4 = Number(it.score4)
          const credits = Number(it.credits)
          const endTs = new Date(toISODate(it.end_date)).getTime()

          if (!Number.isFinite(score4) || !Number.isFinite(credits) || credits <= 0) continue

          const cur = bestByCode.get(code)
          if (!cur) {
            bestByCode.set(code, { score4, credits, endTs })
          } else {
            // choose higher score; if tie -> later semester wins
            if (score4 > cur.score4 || (score4 === cur.score4 && endTs > cur.endTs)) {
              bestByCode.set(code, { score4, credits, endTs })
            }
          }
        }

        // compute CPA from current best map
        let totalCredits = 0
        let totalPoints = 0
        for (const v of bestByCode.values()) {
          totalCredits += v.credits
          totalPoints += v.credits * v.score4
        }

        const cpa = totalCredits > 0 ? round2(totalPoints / totalCredits) : 0

        series.push({
          semester_key: `${sem.start_date} → ${sem.end_date}`,
          start_date: sem.start_date,
          end_date: sem.end_date,
          cpa,
          totalCredits,
          countedSubjects: bestByCode.size,
        })
      }

      const current_cpa = series.length ? series[series.length - 1].cpa : 0

      return res.json({ current_cpa, series })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to calculate CPA" })
    }
  }

  // =========================
  // Import Excel
  // =========================
  const importSchedulesFromExcel = async (req, res) => {
    const { user_id } = req.body
    const file = req.file

    if (!user_id) return res.status(400).json({ error: "Missing user_id" })
    if (!file) return res.status(400).json({ error: "Missing file" })

    try {
      const workbook = XLSX.read(file.buffer, { type: "buffer" })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" })

      const normalized = rows.map((r) => ({
        subject_code: r.subject_code || r.code || r.Code || "",
        subject_name: r.subject_name || r.subject || r.Subject || "",
        day_of_week: r.day_of_week || r.dayOfWeek || r.day || r.Day || "",
        start_time: normalizeExcelTime(r.start_time || r.startTime || r.StartTime || ""),
        end_time: normalizeExcelTime(r.end_time || r.endTime || r.EndTime || ""),
        room: r.room || r.Room || "",
        instructor: r.instructor || r.Instructor || "",
        start_date: normalizeExcelDate(r.start_date || r.startDate || ""),
        end_date: normalizeExcelDate(r.end_date || r.endDate || ""),
      }))

      let inserted = 0
      const errors = []

      const conn = await pool.getConnection()

      for (let i = 0; i < normalized.length; i++) {
        const r = normalized[i]

        const subject_code = norm(r.subject_code)
        const subject_name = norm(r.subject_name)
        const day_of_week = norm(r.day_of_week)
        const start_time = norm(r.start_time)
        const end_time = norm(r.end_time)
        const room = norm(r.room)
        const instructor = norm(r.instructor)
        const start_date = norm(r.start_date)
        const end_date = norm(r.end_date)

        if (!subject_code || !subject_name || !day_of_week || !start_time || !end_time || !start_date || !end_date) {
          errors.push({
            row: i + 2,
            error: "Missing required fields (subject_code, subject_name, day_of_week, start_time, end_time, start_date, end_date)",
          })
          continue
        }

        // Validate time format
        if (!/^\d{2}:\d{2}$/.test(start_time) || !/^\d{2}:\d{2}$/.test(end_time)) {
          errors.push({ row: i + 2, error: "Invalid time format. Use HH:MM" })
          continue
        }

        const conflict = await checkConflicts(conn, {
          user_id,
          subject_code,
          day_of_week,
          start_time,
          end_time,
          room,
          start_date,
          end_date,
        })

        if (!conflict.ok) {
          errors.push({ row: i + 2, error: conflict.error })
          continue
        }

        await conn.execute(
          `
          INSERT INTO schedules
          (user_id, subject_code, subject_name, day_of_week, start_time, end_time, room, instructor, start_date, end_date)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
          [
            user_id,
            subject_code,
            subject_name,
            day_of_week,
            start_time,
            end_time,
            room || null,
            instructor || null,
            start_date,
            end_date,
          ]
        )

        inserted++
      }

      conn.release()
      return res.json({ message: `Imported ${inserted} schedules`, inserted, errors })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to import schedules from excel" })
    }
  }

  return {
    getSchedules,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    importSchedulesFromExcel,
    setScheduleGrade,
    getCPA,
  }
}

module.exports = scheduleController
