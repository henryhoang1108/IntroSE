"use client"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api"

import TaskForm from "../components/TaskForm"
import TaskList from "../components/TaskList"
import "../styles/Management.css"

const toDateInput = (val) => (val ? String(val).slice(0, 10) : "")

export default function TaskManagement({ user }) {
  const navigate = useNavigate()
  const userId = user?.id

  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingTask, setEditingTask] = useState(null)

  useEffect(() => {
    if (!userId) return
    fetchTasks()
    // eslint-disable-next-line
  }, [userId])

  const fetchTasks = async () => {
    try {
      const res = await api.get("/api/task", { params: { user_id: userId } })
      setTasks(Array.isArray(res.data) ? res.data : [])
    } catch (e) {
      alert("Không thể tải tasks")
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (data) => {
    try {
      await api.post("/api/task/add", { ...data, user_id: userId })
      fetchTasks()
    } catch (e) {
      alert(e?.response?.data?.error || "Thêm task thất bại")
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa task này?")) return
    await api.delete(`/api/task/${id}`)
    fetchTasks()
  }

  const openEdit = (task) => {
    setEditingTask({
      ...task,
      deadline: toDateInput(task.deadline),
    })
  }

  const handleUpdate = async (data) => {
    try {
      await api.put(`/api/task/${editingTask.id}`, {
        ...data,
        user_id: userId,
        deadline: toDateInput(data.deadline),
      })
      setEditingTask(null)
      fetchTasks()
    } catch (e2) {
      alert(e2?.response?.data?.error || "Cập nhật task thất bại")
    }
  }

  if (!userId) return <div className="loading">Bạn chưa đăng nhập</div>
  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="management-container">
      <div className="management-header">
        <button className="back-btn" onClick={() => navigate("/")}>← Quay lại</button>
        <h1 className="management-title">Quản Lý Tasks</h1>
      </div>

      <div className="management-grid">
        <div className="panel">
          <h2>Thêm task</h2>
          <TaskForm onSubmit={handleAdd} />
        </div>

        <div className="panel">
          <h2>Danh sách tasks</h2>
          <TaskList tasks={tasks} onEdit={openEdit} onDelete={handleDelete} />
        </div>
      </div>

      {}
      {editingTask && (
        <div className="modal-overlay" onClick={() => setEditingTask(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setEditingTask(null)}>✕</button>
            <h2>Chỉnh sửa Task</h2>

            <TaskForm
              onSubmit={handleUpdate}
              initialData={editingTask}
              onCancel={() => setEditingTask(null)}
              submitText="Cập nhật"
            />
          </div>
        </div>
      )}
    </div>
  )
}
