import { useEffect, useState } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"

import Login from "./pages/Login"
import Register from "./pages/Register"
import Dashboard from "./pages/Dashboard"
import ScheduleManagement from "./pages/ScheduleManagement"
import TaskManagement from "./pages/TaskManagement"
import ExamManagement from "./pages/ExamManagement"

import { getStoredUser } from "./api"
import "./App.css"

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    const storedUser = getStoredUser()

    if (token && storedUser?.id) {
      setIsAuthenticated(true)
      setUser(storedUser)
    } else {
      setIsAuthenticated(false)
      setUser(null)
    }
    setLoading(false)
  }, [])

  const handleLogin = (token, userData) => {
    localStorage.setItem("token", token)
    localStorage.setItem("user", JSON.stringify(userData))
    setIsAuthenticated(true)
    setUser(userData)
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setIsAuthenticated(false)
    setUser(null)
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Dashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/exams" element={isAuthenticated ? <ExamManagement user={user} /> : <Navigate to="/login" />} />
        <Route
          path="/schedule"
          element={
            isAuthenticated ? <ScheduleManagement user={user} /> : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/tasks"
          element={isAuthenticated ? <TaskManagement user={user} /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </Router>
  )
}
