"use client"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api"

import ExamList from "../components/ExamList"
import ExamForm from "../components/ExamForm"
import "../styles/Management.css"

const emptyForm = {
  subject_code: "",
  subject: "",
  date: "",
  time: "",
  room: "",
  duration: "",
}

const toDateInput = (val) => (val ? String(val).slice(0, 10) : "")
const toTimeInput = (val) => (val ? String(val).slice(0, 5) : "")

export default function ExamManagement({ user }) {
  const navigate = useNavigate()
  const userId = user?.id

  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)

  // form state
  const [form, setForm] = useState(emptyForm)

  // modal state
  const [editingExam, setEditingExam] = useState(null)

  useEffect(() => {
    if (!userId) return
    fetchExams()
    // eslint-disable-next-line
  }, [userId])

  const fetchExams = async () => {
    try {
      const res = await api.get("/api/exam", { params: { user_id: userId } })
      setExams(Array.isArray(res.data) ? res.data : [])
    } catch (e) {
      alert("Không thể tải lịch thi")
    } finally {
      setLoading(false)
    }
  }

  const onChangeAdd = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
  }

  const onChangeEdit = (e) => {
    const { name, value } = e.target
    setEditingExam((p) => ({ ...p, [name]: value }))
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      await api.post("/api/exam/add", {
        user_id: userId,
        subject_code: form.subject_code.trim(),
        subject: form.subject.trim(),
        date: form.date, // YYYY-MM-DD
        time: form.time, // HH:mm
        room: form.room.trim(),
        duration: form.duration ? Number(form.duration) : null,
      })
      setForm(emptyForm)
      fetchExams()
    } catch (e2) {
      alert(e2?.response?.data?.error || "Thêm lịch thi thất bại")
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa lịch thi này?")) return
    await api.delete(`/api/exam/${id}`)
    fetchExams()
  }

  const openEdit = (ex) => {
    setEditingExam({
      ...ex,
      date: toDateInput(ex.date),
      time: toTimeInput(ex.time),
      duration: ex.duration ?? "",
    })
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        user_id: userId,
        subject_code: String(editingExam.subject_code || "").trim(),
        subject: String(editingExam.subject || "").trim(),
        date: editingExam.date, // YYYY-MM-DD
        time: editingExam.time, // HH:mm
        room: String(editingExam.room || "").trim(),
        duration: editingExam.duration === "" || editingExam.duration == null ? null : Number(editingExam.duration),
      }

      await api.put(`/api/exam/${editingExam.id}`, payload)

      setEditingExam(null)
      fetchExams()
    } catch (e2) {
      alert(e2?.response?.data?.error || "Cập nhật thất bại")
    }
  }

  if (!userId) return <div className="loading">Bạn chưa đăng nhập</div>
  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="management-container">
      <div className="management-header">
        <button className="back-btn" onClick={() => navigate("/")}>← Quay lại</button>
        <h1 className="management-title">Quản Lý Lịch Thi</h1>
      </div>

      <div className="management-grid">
        <div className="panel">
          <h2>Thêm lịch thi</h2>
          <ExamForm value={form} onChange={onChangeAdd} onSubmit={handleAdd} submitText="Thêm" />
        </div>

        <div className="panel">
          <h2>Danh sách lịch thi</h2>
          <ExamList exams={exams} onEdit={openEdit} onDelete={handleDelete} />
        </div>
      </div>

      {}
      {editingExam && (
        <div className="modal-overlay" onClick={() => setEditingExam(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setEditingExam(null)}>✕</button>
            <h2>Chỉnh sửa lịch thi</h2>

            <ExamForm
              value={editingExam}
              onChange={onChangeEdit}
              onSubmit={handleUpdate}
              submitText="Cập nhật"
              onCancel={() => setEditingExam(null)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
