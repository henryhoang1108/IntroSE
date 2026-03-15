"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api"

import ScheduleForm from "../components/ScheduleForm"
import ScheduleList from "../components/ScheduleList"
import ExcelImport from "../components/ExcelImport"
import NotificationModal from "../components/NotificationModal"
import "../styles/Management.css"

export default function ScheduleManagement({ user }) {
  const navigate = useNavigate()
  const userId = user?.id

  const [schedules, setSchedules] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editingData, setEditingData] = useState(null)
  const [loading, setLoading] = useState(true)

  // Notification modal state
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [noticeTitle, setNoticeTitle] = useState("")
  const [noticeMessage, setNoticeMessage] = useState("")
  const [noticeErrors, setNoticeErrors] = useState([])

  const openNotice = ({ title, message, errors }) => {
    setNoticeTitle(title || "Thông báo")
    setNoticeMessage(message || "")
    setNoticeErrors(Array.isArray(errors) ? errors : [])
    setNoticeOpen(true)
  }

  const closeNotice = () => {
    setNoticeOpen(false)
    setNoticeTitle("")
    setNoticeMessage("")
    setNoticeErrors([])
  }

  useEffect(() => {
    if (!userId) return
    fetchSchedules()
    // eslint-disable-next-line
  }, [userId])

  const fetchSchedules = async () => {
    try {
      const res = await api.get("/api/schedule", { params: { user_id: userId } })
      setSchedules(Array.isArray(res.data) ? res.data : [])
    } catch (e) {
      console.error("fetchSchedules error:", e)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (data) => {
    try {
      await api.post("/api/schedule/add", { ...data, user_id: userId })
      fetchSchedules()
    } catch (e) {
      openNotice({
        title: "Không thể thêm lịch",
        message: e?.response?.data?.error || e?.response?.data?.message || "Thêm lịch thất bại",
        errors: e?.response?.data?.errors || [],
      })
    }
  }

  const handleUpdate = async (id, data) => {
    try {
      await api.put(`/api/schedule/${id}`, { ...data, user_id: userId })
      setEditingId(null)
      setEditingData(null)
      fetchSchedules()
    } catch (e) {
      openNotice({
        title: "Không thể cập nhật",
        message: e?.response?.data?.error || "Cập nhật thất bại",
        errors: e?.response?.data?.errors || [],
      })
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa lịch này?")) return
    await api.delete(`/api/schedule/${id}`)
    fetchSchedules()
  }

  // IMPORT EXCEL: show notification modal when errors
  const handleImportExcel = async (file) => {
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("user_id", String(userId))

      const res = await api.post("/api/schedule/import/excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      const data = res?.data || {}
      const inserted = Number(data.inserted || 0)
      const errs = Array.isArray(data.errors) ? data.errors : []

      if (errs.length > 0 || inserted === 0) {
        openNotice({
          title: "Import thời khóa biểu thất bại",
          message: data.message || `Imported ${inserted} schedules`,
          errors: errs,
        })
        return
      }

      openNotice({
        title: "Import thành công",
        message: data.message || `Imported ${inserted} schedules`,
        errors: [],
      })

      fetchSchedules()
    } catch (e) {
      openNotice({
        title: "Import thất bại",
        message: e?.response?.data?.error || "Không thể import file",
        errors: e?.response?.data?.errors || [],
      })
    }
  }

  if (!userId) return <div className="loading">Bạn chưa đăng nhập</div>
  if (loading) return <div className="loading">Loading...</div>

  const isEditing = Boolean(editingId)

  return (
    <div className="management-container">
      <div className="management-header">
        <button className="back-btn" onClick={() => navigate("/")}>
          ← Quay lại
        </button>
        <h1 className="management-title">Quản Lý Thời Khóa Biểu</h1>
      </div>

      <div className="management-grid">
        <div className="panel">
          <h2>{isEditing ? "Chỉnh sửa lịch" : "Thêm lịch"}</h2>

          <ScheduleForm
            onSubmit={isEditing ? (data) => handleUpdate(editingId, data) : handleAdd}
            initialData={editingData}
            onCancel={() => {
              setEditingId(null)
              setEditingData(null)
            }}
          />

          <div style={{ marginTop: 16 }}>
            <h3>📤 Import Excel</h3>
            <ExcelImport onImport={handleImportExcel} />
          </div>
        </div>

        <div className="panel">
          <h2>Danh sách lịch ({schedules.length})</h2>
          <ScheduleList
            schedules={schedules}
            onEdit={(s) => {
              setEditingId(s.id)
              setEditingData(s)
            }}
            onDelete={handleDelete}
          />
        </div>
      </div>

      {/*  Notification modal auto close after 10s */}
      <NotificationModal
        open={noticeOpen}
        title={noticeTitle}
        message={noticeMessage}
        errors={noticeErrors}
        onClose={closeNotice}
        autoCloseMs={10000}
      />
    </div>
  )
}
