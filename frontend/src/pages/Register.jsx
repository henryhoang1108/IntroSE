import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import api from "../api"
import "../styles/Auth.css"

export default function Register() {
  const navigate = useNavigate()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (password !== confirm) {
      setError("Mật khẩu và xác nhận mật khẩu không khớp")
      return
    }

    setLoading(true)
    try {
      await api.post("/api/auth/register", {
        username: email, // username = email
        email,
        password,
        full_name: name,
      })

      setSuccess("Đăng ký thành công! Chuyển sang đăng nhập...")
      setTimeout(() => navigate("/login", { replace: true }), 1200)
    } catch (err) {
      const msg = err.response?.data?.error || "Đăng ký thất bại"
      setError(msg)

      // nav to login
      if (String(msg).toLowerCase().includes("exists")) {
        setTimeout(() => navigate("/login", { replace: true }), 1200)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Đăng Ký</h1>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className="auth-input"
            placeholder="Họ và tên"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="auth-input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Xác nhận mật khẩu"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />

          <button className="auth-button" disabled={loading}>
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </form>

        {}
        <p className="auth-footer">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </div>
  )
}
