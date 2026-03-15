"use client"

import { useState, useEffect } from "react"
import "../styles/components.css"

function TaskForm({ onSubmit, initialData, onCancel }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: "",
    priority: "medium",
    status: "pending",
  })

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        deadline: initialData.deadline?.split("T")[0] || "",
      })
    }
  }, [initialData])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      deadline: `${formData.deadline}T00:00:00`,
    })
    setFormData({
      title: "",
      description: "",
      deadline: "",
      priority: "medium",
      status: "pending",
    })
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-group">
        <label htmlFor="title">Tiêu Đề</label>
        <input
          id="title"
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          placeholder="VD: Làm bài tập toán"
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Mô Tả</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Chi tiết công việc..."
          rows="3"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="deadline">Deadline</label>
          <input id="deadline" type="date" name="deadline" value={formData.deadline} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label htmlFor="priority">Độ Ưu Tiên</label>
          <select name="priority" value={formData.priority} onChange={handleChange}>
            <option value="low">Thấp</option>
            <option value="medium">Trung Bình</option>
            <option value="high">Cao</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="status">Trạng Thái</label>
        <select name="status" value={formData.status} onChange={handleChange}>
          <option value="pending">Chưa Làm</option>
          <option value="in_progress">Đang Làm</option>
          <option value="completed">Hoàn Thành</option>
        </select>
      </div>

      <div className="form-buttons">
        <button type="submit" className="btn-primary">
          {initialData ? "Cập Nhật" : "Thêm"}
        </button>
        {initialData && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Hủy
          </button>
        )}
      </div>
    </form>
  )
}

export default TaskForm
