import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api"

import WeatherWidget from "../components/WeatherWidget"
import SchedulePreview from "../components/SchedulePreview"
import TaskPreview from "../components/TaskPreview"
import DeadlineReminders from "../components/DeadlineReminders"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"

import "../styles/Dashboard.css"

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate()

  const [schedules, setSchedules] = useState([])
  const [tasks, setTasks] = useState([])
  const [reminders, setReminders] = useState([])
  const [weather, setWeather] = useState(null)

  const [city, setCity] = useState(user?.city || "Hanoi")

  // CPA
  const [cpaSeries, setCpaSeries] = useState([])

  // Exams today
  const [todayExams, setTodayExams] = useState([])

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    fetchData()
    // eslint-disable-next-line
  }, [user?.id])

  const toMidnightLocal = (dateStr) => {
    if (!dateStr) return null
    const iso = String(dateStr).slice(0, 10) // YYYY-MM-DD
    // using local midnight prevent get wrong day due to timezone
    const d = new Date(`${iso}T00:00:00`)
    if (Number.isNaN(d.getTime())) return null
    d.setHours(0, 0, 0, 0)
    return d
  }

  const isInRange = (day, startStr, endStr) => {
    const s = toMidnightLocal(startStr)
    const e = toMidnightLocal(endStr)
    if (!s || !e) return true 
    return day >= s && day <= e
  }

  const fetchData = async () => {
    try {
      const [s, t, r, w, cpaRes, examsTodayRes] = await Promise.all([
        api.get("/api/schedule", { params: { user_id: user.id } }),
        api.get("/api/task", { params: { user_id: user.id } }),
        api.get("/api/task/reminders", { params: { user_id: user.id } }),
        api.get("/api/weather", { params: { city } }),
        api.get("/api/schedule/cpa", { params: { user_id: user.id } }),
        api.get("/api/exam/today", { params: { user_id: user.id } }),
      ])

      // today's schedule
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayWeekday = today.toLocaleDateString("en-US", { weekday: "long" })

      const todaySchedules = (s.data || []).filter((sch) => {
        return sch.day_of_week === todayWeekday && isInRange(today, sch.start_date, sch.end_date)
      })

      setSchedules(todaySchedules)
      setTasks(t.data || [])
      setReminders(r.data || [])
      setWeather(w.data || null)

      setCpaSeries(cpaRes.data?.series || [])
      setTodayExams(examsTodayRes.data || [])
    } catch (e) {
      console.error("Dashboard fetch error:", e)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    onLogout()
    navigate("/login", { replace: true })
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="dashboard-brand">
          <div className="dashboard-title">Student Learning</div>
          <div className="dashboard-subtitle">
            Welcome, {user?.full_name || user?.username}
          </div>
        </div>

        <div className="dashboard-actions">
          <button className="nav-btn" onClick={() => navigate("/schedule")}>
            Thời Khóa Biểu
          </button>
          <button className="nav-btn" onClick={() => navigate("/tasks")}>
            Tasks
          </button>
          <button className="nav-btn" onClick={() => navigate("/exams")}>
            Lịch Thi
          </button>
          <button className="nav-btn danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        <WeatherWidget
          city={city}
          setCity={setCity}
          weather={weather}
          onRefresh={fetchData}
        />

        {/* Exams + CPA chart */}
        <div className="grid-2">
          <div className="panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2>📝 Lịch thi hôm nay</h2>
              <button className="nav-btn" onClick={() => navigate("/exams")}>
                Quản lý
              </button>
            </div>

            {todayExams.length === 0 ? (
              <p className="no-data">Hôm nay không có lịch thi 🎉</p>
            ) : (
              <div className="exam-today-list">
                {todayExams.map((ex) => (
                  <div key={ex.id} className="exam-row">
                    <div className="exam-main">
                      <div className="exam-subject">
                        <span className="badge">{ex.subject_code}</span> {ex.subject}
                      </div>
                      <div className="exam-meta">
                        ⏰ {String(ex.time).slice(0, 5)} · 📍 {ex.room}
                        {ex.duration ? ` · ⏳ ${ex.duration}p` : ""}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <h2>📈 Biểu đồ CPA theo kỳ</h2>
            {cpaSeries.length === 0 ? (
              <p className="no-data">Chưa có dữ liệu CPA</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={cpaSeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="semester_key" />
                  <YAxis domain={[0, 4]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="cpa"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <DeadlineReminders reminders={reminders} />

        <div className="grid-2">
          <div className="panel">
            <h2>📅 Lịch Học Hôm Nay</h2>
            <SchedulePreview schedules={schedules} />
          </div>

          <div className="panel">
            <h2>📌 Tasks</h2>
            <TaskPreview tasks={tasks} />
          </div>
        </div>
      </div>
    </div>
  )
}
