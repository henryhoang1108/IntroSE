"use client"
import "../styles/components.css"

export default function ExamForm({
  value,
  onChange,
  onSubmit,
  submitText = "Thêm",
  onCancel,
}) {
  return (
    <form onSubmit={onSubmit} className="form">
      <div className="form-row">
        <div className="form-group">
          <label>Mã môn</label>
          <input
            name="subject_code"
            value={value.subject_code || ""}
            onChange={onChange}
            required
            placeholder="VD: IT1108"
          />
        </div>

        <div className="form-group">
          <label>Phòng</label>
          <input
            name="room"
            value={value.room || ""}
            onChange={onChange}
            required
            placeholder="VD: D9-101"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Tên môn</label>
        <input
          name="subject"
          value={value.subject || ""}
          onChange={onChange}
          required
          placeholder="VD: Nhập môn lập trình"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Ngày thi</label>
          <input
            type="date"
            name="date"
            value={value.date || ""}
            onChange={onChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Giờ thi</label>
          <input
            type="time"
            name="time"
            value={value.time || ""}
            onChange={onChange}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label>Thời lượng (phút) (tuỳ chọn)</label>
        <input
          type="number"
          name="duration"
          value={value.duration ?? ""}
          onChange={onChange}
          placeholder="VD: 90"
        />
      </div>

      <div className="form-buttons">
        <button type="submit" className="btn-primary">{submitText}</button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Hủy
          </button>
        )}
      </div>
    </form>
  )
}
