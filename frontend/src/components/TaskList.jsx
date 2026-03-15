"use client"
import { formatDistanceToNow } from "date-fns"
import { vi } from "date-fns/locale"
import "../styles/components.css"

export default function TaskList({ tasks, onEdit, onDelete }) {
  if (!tasks || tasks.length === 0) {
    return <p className="no-data">Không có task nào</p>
  }

  const sortedTasks = [...tasks].sort((a, b) => new Date(a.deadline) - new Date(b.deadline))

  return (
    <div className="list-container">
      {sortedTasks.map((task) => (
        <div key={task.id} className="list-item task-item">
          <div className="item-header">
            <h3>{task.title}</h3>
          </div>

          <div className="item-body">
            {task.description && <p>{task.description}</p>}
            <div>📅 {formatDistanceToNow(new Date(task.deadline), { locale: vi, addSuffix: true })}</div>
          </div>

          <div className="item-actions">
            <button className="btn-edit" onClick={() => onEdit(task)}>✏️ Sửa</button>
            <button className="btn-delete" onClick={() => onDelete(task.id)}>🗑️ Xóa</button>
          </div>
        </div>
      ))}
    </div>
  )
}