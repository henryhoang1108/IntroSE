import "../styles/components.css"

export default function SchedulePreview({ schedules }) {
  if (!Array.isArray(schedules) || schedules.length === 0) {
    return <div className="muted">Chưa có lịch học hôm nay.</div>
  }

  const items = schedules.slice(0, 6)

  return (
    <div className="preview-list">
      {items.map((s) => {
        const subject = s.subject_name ?? s.subject ?? "(Chưa có tên môn)"
        const room = s.room ? `• ${s.room}` : ""
        const day_of_week = s.day_of_week
        const start = (s.start_time ?? s.startTime ?? "").toString().slice(0, 5)
        const end = (s.end_time ?? s.endTime ?? "").toString().slice(0, 5)

        return (
          <div key={s.id} className="preview-row">
            <div className="preview-left">
              <div className="preview-title">
                {subject} <span className="preview-sub">{room}</span>
              </div>
              <div className="preview-meta">
                {start && end ? `${start} - ${end}` : "Chưa có thời gian"}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
