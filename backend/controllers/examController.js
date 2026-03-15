const examController = (pool) => {
  const norm = (v) => String(v ?? "").trim()

  const timeToMinutes = (hhmmss) => {
    // accepts "HH:MM" or "HH:MM:SS"
    const [h, m] = String(hhmmss).split(":").map((x) => Number(x))
    return h * 60 + m
  }

  const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd

  const validateNoConflict = async (conn, { user_id, date, time, duration }, excludeId = null) => {
    const [rows] = await conn.execute(
      `
      SELECT id, time, duration
      FROM exams
      WHERE user_id = ?
        AND date = ?
        ${excludeId ? "AND id <> ?" : ""}
      ORDER BY time ASC
      `,
      excludeId ? [user_id, date, excludeId] : [user_id, date]
    )

    const start = timeToMinutes(time)
    const dur = duration ? Number(duration) : 0
    const end = start + (Number.isFinite(dur) ? dur : 0)

    for (const ex of rows) {
      const exStart = timeToMinutes(ex.time)
      const exDur = ex.duration ? Number(ex.duration) : 0
      const exEnd = exStart + (Number.isFinite(exDur) ? exDur : 0)

      if ((!dur && !exDur && exStart === start) || overlaps(start, end || start + 1, exStart, exEnd || exStart + 1)) {
        return {
          ok: false,
          error: `Trong ngày ${date} không thể có 2 môn thi trùng giờ.`,
        }
      }
    }

    return { ok: true }
  }

  // GET /api/exam?user_id=...
  const getExams = async (req, res) => {
    const { user_id } = req.query
    if (!user_id) return res.status(400).json({ error: "user_id required" })

    try {
      const conn = await pool.getConnection()
      const [rows] = await conn.execute(
        `
        SELECT *
        FROM exams
        WHERE user_id = ?
        ORDER BY date DESC, time ASC
        `,
        [user_id]
      )
      conn.release()
      return res.json(rows)
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to fetch exams" })
    }
  }

  // GET /api/exam/today?user_id=...   (for dashboard)
  const getTodayExams = async (req, res) => {
    const { user_id } = req.query
    if (!user_id) return res.status(400).json({ error: "user_id required" })

    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, "0")
    const dd = String(today.getDate()).padStart(2, "0")
    const iso = `${yyyy}-${mm}-${dd}`

    try {
      const conn = await pool.getConnection()
      const [rows] = await conn.execute(
        `
        SELECT *
        FROM exams
        WHERE user_id = ?
          AND date = ?
        ORDER BY time ASC
        `,
        [user_id, iso]
      )
      conn.release()
      return res.json(rows)
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to fetch today exams" })
    }
  }

  // POST /api/exam/add
  const addExam = async (req, res) => {
    const { user_id, subject_code, subject, date, time, room, duration } = req.body

    if (!user_id || !subject_code || !subject || !date || !time || !room) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    try {
      const conn = await pool.getConnection()

      const conflict = await validateNoConflict(conn, { user_id, date, time, duration })
      if (!conflict.ok) {
        conn.release()
        return res.status(400).json({ error: conflict.error })
      }

      const [result] = await conn.execute(
        `
        INSERT INTO exams (user_id, subject_code, subject, date, time, room, duration)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [user_id, norm(subject_code), norm(subject), date, time, norm(room), duration ?? null]
      )

      conn.release()
      return res.json({ id: result.insertId, message: "Exam added" })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to add exam" })
    }
  }

  // PUT /api/exam/:id
  const updateExam = async (req, res) => {
    const { id } = req.params
    const { user_id, subject_code, subject, date, time, room, duration } = req.body

    if (!user_id || !subject_code || !subject || !date || !time || !room) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    try {
      const conn = await pool.getConnection()

      const conflict = await validateNoConflict(conn, { user_id, date, time, duration }, id)
      if (!conflict.ok) {
        conn.release()
        return res.status(400).json({ error: conflict.error })
      }

      const [result] = await conn.execute(
        `
        UPDATE exams
        SET subject_code=?, subject=?, date=?, time=?, room=?, duration=?
        WHERE id=? AND user_id=?
        `,
        [norm(subject_code), norm(subject), date, time, norm(room), duration ?? null, id, user_id]
      )

      conn.release()
      if (result.affectedRows === 0) return res.status(404).json({ error: "Exam not found" })
      return res.json({ message: "Exam updated" })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to update exam" })
    }
  }

  // DELETE /api/exam/:id
  const deleteExam = async (req, res) => {
    const { id } = req.params
    try {
      const conn = await pool.getConnection()
      const [result] = await conn.execute(`DELETE FROM exams WHERE id=?`, [id])
      conn.release()
      if (result.affectedRows === 0) return res.status(404).json({ error: "Exam not found" })
      return res.json({ message: "Exam deleted" })
    } catch (e) {
      console.error(e)
      return res.status(500).json({ error: "Failed to delete exam" })
    }
  }

  return { getExams, getTodayExams, addExam, updateExam, deleteExam }
}

module.exports = examController
