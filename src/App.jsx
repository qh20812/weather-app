import { useEffect, useState } from "react";
import "./App.css";

const API_KEY =
  import.meta.env.VITE_WEATHER_KEY ||
  // eslint-disable-next-line no-undef
  (typeof __WEATHER_KEY__ !== "undefined" ? __WEATHER_KEY__ : "");

function App() {
  const [searchText, setSearchText] = useState("Ho Chi Minh");
  const [city, setCity] = useState("Ho Chi Minh");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchWeather = async () => {
      if (!city) {
        setError("Vui long nhap ten thanh pho.");
        setData(null);
        return;
      }

      if (!API_KEY) {
        setError("Khong tim thay API key. Hay kiem tra file .env.");
        setData(null);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=vi`;
        const response = await fetch(url);
        const result = await response.json();

        if (!response.ok) {
          const code = Number(result.cod ?? response.status);

          if (code === 401) {
            throw new Error(
              "API key khong hop le hoac chua duoc kich hoat. Hay tao key moi tren OpenWeatherMap, xac minh email, cho vai phut va khoi dong lai dev server.",
            );
          }

          if (code === 404) {
            throw new Error("Khong tim thay thanh pho. Hay thu ten khac.");
          }

          throw new Error(result.message || "Khong the lay du lieu thoi tiet.");
        }

        setData(result);
      } catch (err) {
        setData(null);
        setError(err.message || "Da co loi xay ra.");
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city]);

  const handleSearch = () => {
    const nextCity = searchText.trim();
    if (!nextCity) {
      setError("Vui long nhap ten thanh pho.");
      return;
    }

    setCity(nextCity);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <main className="weather-page">
      <section className="weather-card">
        <p className="eyebrow">Weather Live</p>
        <h1>Kiểm tra thời tiết thành phố</h1>

        <div className="search-row">
          <input
            type="text"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nhap ten thanh pho..."
            aria-label="Ten thanh pho"
          />
          <button type="button" onClick={handleSearch}>
            Tìm kiếm
          </button>
        </div>

        {loading && <p className="status">Đang tải dữ liệu...</p>}
        {!loading && error && <p className="status error">{error}</p>}

        {!loading && !error && data && (
          <article className="result-grid">
            <div className="result-item">
              <span>Nhiệt độ</span>
              <strong>{Math.round(data.main.temp)}&deg;C</strong>
            </div>

            <div className="result-item">
              <span>Độ ẩm</span>
              <strong>{data.main.humidity}%</strong>
            </div>

            <div className="result-item full-width">
              <span>Thời tiết</span>
              <strong>{data.weather?.[0]?.description || "Không rõ"}</strong>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

export default App;
