import { useEffect, useState } from "react"
import "../styles/components.css"

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

function ScheduleForm({ onSubmit, initialData, onCancel }) {
  const [formData, setFormData] = useState({
    subject_code: "",
    subject_name: "",
    day_of_week: "Monday",
    start_time: "08:00",
    end_time: "09:00",
    room: "",
    instructor: "",
    start_date: "",
    end_date: "",
  })

  useEffect(() => {
    if (initialData) {
      setFormData({
        subject_code: initialData.subject_code || "",
        subject_name: initialData.subject_name || "",
        day_of_week: initialData.day_of_week || "Monday",
        start_time: String(initialData.start_time || "08:00").slice(0, 5),
        end_time: String(initialData.end_time || "09:00").slice(0, 5),
        room: initialData.room || "",
        instructor: initialData.instructor || "",
        start_date: String(initialData.start_date || "").slice(0, 10),
        end_date: String(initialData.end_date || "").slice(0, 10),
      })
    }
  }, [initialData])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
    if (!initialData) {
      setFormData({
        subject_code: "",
        subject_name: "",
        day_of_week: "Monday",
        start_time: "08:00",
        end_time: "09:00",
        room: "",
        instructor: "",
        start_date: "",
        end_date: "",
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-row">
        <div className="form-group">
          <label>Mã môn</label>
          <input
            type="text"
            name="subject_code"
            value={formData.subject_code}
            onChange={handleChange}
            required
            placeholder="VD: IT1108"
          />
        </div>

        <div className="form-group">
          <label>Tên môn</label>
          <input
            type="text"
            name="subject_name"
            value={formData.subject_name}
            onChange={handleChange}
            required
            placeholder="VD: Nhập môn lập trình"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Ngày trong tuần</label>
        <select name="day_of_week" value={formData.day_of_week} onChange={handleChange}>
          {DAYS_OF_WEEK.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Giờ bắt đầu</label>
          <input type="time" name="start_time" value={formData.start_time} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Giờ kết thúc</label>
          <input type="time" name="end_time" value={formData.end_time} onChange={handleChange} required />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Từ ngày</label>
          <input type="date" name="start_date" value={formData.start_date} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Đến ngày</label>
          <input type="date" name="end_date" value={formData.end_date} onChange={handleChange} required />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Phòng học</label>
          <input type="text" name="room" value={formData.room} onChange={handleChange} placeholder="VD: D9-101" />
        </div>

        <div className="form-group">
          <label>Giảng viên</label>
          <input
            type="text"
            name="instructor"
            value={formData.instructor}
            onChange={handleChange}
            placeholder="VD: Thầy/Cô Nguyễn Văn A"
          />
        </div>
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

export default ScheduleForm
