import "../styles/components.css"

const formatDate = (d) => {
  if (!d) return "-"
  // d must be "2026-01-17" or ISO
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
  // fallback 
  if (s === "in_progress") return "Đang làm"
  return s || "-"
}

export default function TaskPreview({ tasks }) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return <div className="muted">Chưa có task nào.</div>
  }

  const items = [...tasks]
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 8)

  return (
    <div className="preview-list">
      {items.map((t) => (
        <div key={t.id} className="task-line">
          <div className="task-line__title">{t.title}</div>
          <div className="task-line__date">{formatDate(t.deadline)}</div>
          <span className={`pill pill--${t.status}`}>{statusLabel(t.status)}</span>
        </div>
      ))}
    </div>
  )
}
