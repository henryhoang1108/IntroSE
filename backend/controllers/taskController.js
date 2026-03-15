module.exports = (pool) => {
  const isValidStatus = (s) =>  ["pending", "in_progress", "completed"].includes(s)

  const isValidPriority = (p) => p === "low" || p === "medium" || p === "high"

  return {
    // GET /api/task?user_id=1
    getTasks: async (req, res) => {
      try {
        const userId = req.query.user_id
        if (!userId) return res.status(400).json({ error: "Missing user_id" })

        const [rows] = await pool.query(
          "SELECT * FROM tasks WHERE user_id = ? ORDER BY deadline ASC, created_at DESC",
          [userId]
        )
        res.json(rows)
      } catch (err) {
        console.error("getTasks error:", err)
        res.status(500).json({ error: "Failed to fetch tasks" })
      }
    },

    // POST /api/task/add
    addTask: async (req, res) => {
      try {
        const { user_id, title, description, status, priority, deadline } = req.body

        if (!user_id || !title || !deadline) {
          return res.status(400).json({ error: "Missing required fields (user_id, title, deadline)" })
        }

        if (status && !isValidStatus(status)) {
          return res.status(400).json({ error: "Invalid status. Use 'pending' or 'completed'." })
        }
        if (priority && !isValidPriority(priority)) {
          return res.status(400).json({ error: "Invalid priority. Use 'low' | 'medium' | 'high'." })
        }

        const [result] = await pool.query(
          `INSERT INTO tasks (user_id, title, description, status, priority, deadline)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            user_id,
            title,
            description || null,
            status || "pending",
            priority || "medium",
            deadline,
          ]
        )

        res.status(201).json({ message: "Task added", taskId: result.insertId })
      } catch (err) {
        console.error("addTask error:", err)
        res.status(500).json({ error: "Failed to add task" })
      }
    },

    // PUT /api/task/:id  
    updateTask: async (req, res) => {
      try {
        const { id } = req.params
        const { user_id, title, description, status, priority, deadline } = req.body

        if (!user_id) return res.status(400).json({ error: "Missing user_id" })

        if (!title || !deadline) {
          return res.status(400).json({ error: "Missing required fields (title, deadline)" })
        }

        if (status && !isValidStatus(status)) {
          return res.status(400).json({ error: "Invalid status. Use 'pending' or 'completed'." })
        }
        if (priority && !isValidPriority(priority)) {
          return res.status(400).json({ error: "Invalid priority. Use 'low' | 'medium' | 'high'." })
        }

        const [result] = await pool.query(
          `UPDATE tasks
           SET title = ?, description = ?, status = ?, priority = ?, deadline = ?
           WHERE id = ? AND user_id = ?`,
          [
            title,
            description || null,
            status || "pending",
            priority || "medium",
            deadline,
            id,
            user_id,
          ]
        )

        if (result.affectedRows === 0) {
          return res.status(404).json({ error: "Task not found (or not owned by user)" })
        }

        res.json({ message: "Task updated" })
      } catch (err) {
        console.error("updateTask error:", err)
        res.status(500).json({ error: "Failed to update task" })
      }
    },

    // PATCH /api/task/:id/status
    updateTaskStatus: async (req, res) => {
      try {
        const { id } = req.params
        const { status } = req.body

        if (!status) return res.status(400).json({ error: "Missing status" })
        if (!isValidStatus(status)) {
          return res.status(400).json({ error: "Invalid status. Use 'pending' or 'completed'." })
        }

        const [result] = await pool.query("UPDATE tasks SET status = ? WHERE id = ?", [status, id])

        if (result.affectedRows === 0) return res.status(404).json({ error: "Task not found" })

        res.json({ message: "Task status updated" })
      } catch (err) {
        console.error("updateTaskStatus error:", err)
        res.status(500).json({ error: "Failed to update task status" })
      }
    },

    // DELETE /api/task/:id
    deleteTask: async (req, res) => {
      try {
        const { id } = req.params
        const [result] = await pool.query("DELETE FROM tasks WHERE id = ?", [id])

        if (result.affectedRows === 0) return res.status(404).json({ error: "Task not found" })

        res.json({ message: "Task deleted" })
      } catch (err) {
        console.error("deleteTask error:", err)
        res.status(500).json({ error: "Failed to delete task" })
      }
    },

    // GET /api/task/reminders?user_id=1
    getDeadlineReminders: async (req, res) => {
      try {
        const userId = req.query.user_id
        if (!userId) return res.status(400).json({ error: "Missing user_id" })

        const [rows] = await pool.query(
          `SELECT id, title, deadline, priority, status
           FROM tasks
           WHERE user_id = ? AND status = 'pending' AND deadline >= CURDATE() AND deadline <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)
           ORDER BY deadline ASC`,
          [userId]
        )

        res.json(rows)
      } catch (err) {
        console.error("getDeadlineReminders error:", err)
        res.status(500).json({ error: "Failed to fetch reminders" })
      }
    },
  }
}
