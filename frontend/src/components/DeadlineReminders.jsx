import "../styles/components.css"

const formatDate = (d) => {
  if (!d) return "-"
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return String(d).slice(0, 10)
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, "0")
  const dd = String(date.getDate()).padStart(2, "0")
  return `${dd}/${mm}/${yyyy}`
}

const statusLabel = (s) => {
  if (s === "completed") return "Đã xong"
  if (s === "pending") return "Chưa làm"
  if (s === "in_progress") return "Đang làm"
  return s || "-"
}

export default function DeadlineReminders({ reminders }) {
  const items = Array.isArray(reminders) ? reminders : []

  return (
    <div className="dash-card">
      <div className="dash-card__header">
        <div className="dash-title">
          <span className="dash-emoji">🔔</span>
          <div>
            <div className="dash-title__main">Nhắc Nhở Deadline ({items.length})</div>
            <div className="dash-title__sub">Các task sắp đến hạn</div>
          </div>
        </div>
      </div>

      <div className="dash-card__body">
        {items.length === 0 ? (
          <div className="muted">Không có deadline nào sắp tới.</div>
        ) : (
          <div className="preview-list">
            {items.slice(0, 8).map((t) => (
              <div key={t.id} className="task-line">
                <div className="task-line__title">{t.title}</div>
                <div className="task-line__date">{formatDate(t.deadline)}</div>
                <span className={`pill pill--${t.status}`}>{statusLabel(t.status)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
