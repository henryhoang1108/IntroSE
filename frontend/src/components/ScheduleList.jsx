"use client"
import "../styles/components.css"

const formatDateVN = (d) => {
  if (!d) return "-"
  const s = String(d).slice(0, 10)
  const [yyyy, mm, dd] = s.split("-")
  return yyyy && mm && dd ? `${dd}/${mm}/${yyyy}` : s
}

const DAY_ORDER = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7,
}

export default function ScheduleList({ schedules, onEdit, onDelete }) {
  if (!schedules || schedules.length === 0) return <p className="no-data">Không có lịch nào</p>

  const sorted = [...schedules].sort((a, b) => {
    const aEnd = new Date(String(a.end_date || "").slice(0, 10)).getTime() || 0
    const bEnd = new Date(String(b.end_date || "").slice(0, 10)).getTime() || 0
    if (bEnd !== aEnd) return bEnd - aEnd // gan DL nhat truoc

    const aDay = DAY_ORDER[a.day_of_week] || 99
    const bDay = DAY_ORDER[b.day_of_week] || 99
    if (aDay !== bDay) return aDay - bDay

    const aTime = String(a.start_time || "")
    const bTime = String(b.start_time || "")
    return aTime.localeCompare(bTime)
  })

  return (
    <div className="list-container">
      {sorted.map((s) => (
        <div key={s.id} className="list-item">
          <div className="item-header" style={{ justifyContent: "space-between", gap: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h3 style={{ margin: 0 }}>
                  <span style={{ opacity: 0.9, fontWeight: 900 }}>{s.subject_code}</span>
                  <span style={{ opacity: 0.7, margin: "0 6px" }}>—</span>
                  <span>{s.subject_name}</span>
                </h3>

                {s.letter_grade && (
                  <span className="badge" style={{ padding: "6px 10px" }}>
                    {s.letter_grade}
                  </span>
                )}
              </div>

              <div className="meta">
                <span>📅 {s.day_of_week}</span>
                <span style={{ marginLeft: 10 }}>
                  ⏰ {String(s.start_time || "").slice(0, 5)} - {String(s.end_time || "").slice(0, 5)}
                </span>
              </div>
            </div>

            <div className="item-actions">
              <button onClick={() => onEdit(s)} className="btn-edit">
                ✏️ Sửa
              </button>
              <button onClick={() => onDelete(s.id)} className="btn-delete">
                🗑️ Xóa
              </button>
            </div>
          </div>

          <div className="item-body">
            <div className="meta">📍 Phòng: {s.room || "-"}</div>
            {s.instructor && <div className="meta">👩‍🏫 Giảng viên: {s.instructor}</div>}

            <div className="meta">
              📆 Kỳ học: <b>{formatDateVN(s.start_date)}</b> → <b>{formatDateVN(s.end_date)}</b>
            </div>

            {s.score10 != null && s.score4 != null && (
              <div className="meta">
                🎯 Điểm: <b>{Number(s.score10).toFixed(2)}</b> (10) • <b>{Number(s.score4).toFixed(2)}</b> (4)
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
