"use client"
import "../styles/components.css"

export default function ExamList({ exams, onEdit, onDelete }) {
  if (!exams || exams.length === 0) {
    return <p className="no-data">Chưa có lịch thi</p>
  }

  return (
    <div className="list-container">
      {exams.map((ex) => (
        <div key={ex.id} className="list-item">
          <div className="item-header">
            <h3>
              <span className="badge">{ex.subject_code}</span> {ex.subject}
            </h3>
            <div className="item-actions">
              <button className="btn-edit" onClick={() => onEdit(ex)}>
                ✏️ Sửa
              </button>
              <button className="btn-delete" onClick={() => onDelete(ex.id)}>
                🗑️ Xóa
              </button>
            </div>
          </div>

          <div className="item-body">
            <div>📅 {String(ex.date).slice(0, 10)} · ⏰ {String(ex.time).slice(0, 5)}</div>
            <div>📍 Phòng: {ex.room}</div>
            {ex.duration ? <div>⏳ Thời lượng: {ex.duration} phút</div> : null}
          </div>
        </div>
      ))}
    </div>
  )
}
