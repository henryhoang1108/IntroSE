"use client"

import { useRef } from "react"
import "../styles/components.css"

function ExcelImport({ onImport }) {
  const fileInputRef = useRef(null)

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      onImport(file)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="import-container">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileSelect}
        style={{ display: "none" }}
      />

      <button onClick={handleClick} className="btn-primary btn-large">
        📤 Chọn File Excel
      </button>

      <p className="helper-text">
        Format: <b>subject_name</b>, <b>subject_code</b>, <b>day_of_week</b>, <b>start_time</b>, <b>end_time</b>,{" "}
        <b>room</b>, <b>instructor</b>, <b>start_date</b>, <b>end_date</b>
      </p>

      <p className="helper-text" style={{ opacity: 0.8, marginTop: 6 }}>
        Ví dụ day_of_week: Monday...Sunday | start_time: 08:00 | start_date: 2026-02-17
      </p>
    </div>
  )
}

export default ExcelImport
