"use client"
import { useEffect, useMemo } from "react"
import "../styles/Management.css"

export default function NotificationModal({
  open,
  title = "Thông báo",
  message = "",
  errors = [],
  onClose,
  autoCloseMs = 10000,
}) {
  const safeErrors = useMemo(() => (Array.isArray(errors) ? errors : []), [errors])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => {
      onClose?.()
    }, autoCloseMs)
    return () => clearTimeout(t)
  }, [open, autoCloseMs, onClose])

  if (!open) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal notification-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <h2 style={{ marginBottom: 8 }}>{title}</h2>

        {message ? <p className="notification-message">{message}</p> : null}

        {safeErrors.length > 0 && (
          <div className="notification-errors">
            <div className="notification-errors-title">Chi tiết lỗi ({safeErrors.length}):</div>
            <ul>
              {safeErrors.map((er, idx) => {
                
                const text =
                  typeof er === "string"
                    ? er
                    : `Dòng ${er.row ?? "?"}: ${er.error ?? JSON.stringify(er)}`
                return <li key={idx}>{text}</li>
              })}
            </ul>
          </div>
        )}

        <div className="form-buttons" style={{ marginTop: 14 }}>
          <button className="btn-primary" type="button" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className="notification-hint">Tự đóng sau {Math.round(autoCloseMs / 1000)}s</div>
      </div>
    </div>
  )
}
