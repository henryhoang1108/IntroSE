import "../styles/components.css"

export default function WeatherWidget({ city, setCity, weather, onRefresh }) {
  return (
    <div className="dash-card">
      <div className="dash-card__header">
        <div className="dash-title">
          <span className="dash-emoji">🌤️</span>
          <div>
            <div className="dash-title__main">Thời Tiết</div>
          </div>
        </div>

        <button onClick={onRefresh} className="icon-btn" title="Refresh">
          ↻
        </button>
      </div>

      <div className="dash-card__body">
        <div className="weather-search">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onRefresh()}
            placeholder="Nhập thành phố..."
            className="input"
          />
        </div>

        {weather ? (
          <div className="weather-grid">
            <div className="weather-main">
              <div className="weather-temp">{Math.round(weather.temperature)}°C</div>
              <div className="weather-desc">{weather.description}</div>
            </div>

            <div className="weather-metrics">
              <div className="metric">
                <div className="metric-label">Cảm giác</div>
                <div className="metric-value">{Math.round(weather.feelsLike)}°C</div>
              </div>
              <div className="metric">
                <div className="metric-label">Độ ẩm</div>
                <div className="metric-value">{weather.humidity}%</div>
              </div>
              <div className="metric">
                <div className="metric-label">Gió</div>
                <div className="metric-value">{weather.windSpeed} m/s</div>
              </div>
              <div className="metric">
                <div className="metric-label">Áp suất</div>
                <div className="metric-value">{weather.pressure} hPa</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="muted">Chưa có dữ liệu thời tiết. Nhấn ↻ để tải.</div>
        )}
      </div>
    </div>
  )
}
