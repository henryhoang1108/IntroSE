import axios from "axios"

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api

export function getStoredUser() {
  try {
    const u = localStorage.getItem("user")
    return u ? JSON.parse(u) : null
  } catch {
    return null
  }
}
