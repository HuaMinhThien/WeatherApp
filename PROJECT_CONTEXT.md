# Ngữ cảnh dự án: FrontendMentor Weather App

Tài liệu này cung cấp bức tranh tổng quan về kiến trúc, luồng dữ liệu, quy ước kỹ thuật và chi tiết giao diện (UI/UX) của dự án **FrontendMentor-WeatherApp** để các AI agent hoặc lập trình viên khác có thể nắm bắt nhanh và tiếp tục phát triển chính xác.

---

## 1. Tổng quan & Tech Stack

- **Loại ứng dụng:** Ứng dụng dự báo thời tiết (Single-page Client App chạy trên Next.js App Router).
- **Framework & Runtime:**
  - `next`: `^15.3.0` (App Router)
  - `react` & `react-dom`: `^19.0.0`
  - `typescript`: `^5.7.0` (`strict: true`, `noUncheckedIndexedAccess: true`, path alias `@/*` -> `./src/*`)
- **Styling:** Pure CSS trong [`src/app/globals.css`](src/app/globals.css) (không dùng Tailwind hay thư viện UI bên ngoài).
- **Cấu hình Next.js:** [`next.config.ts`](next.config.ts) bật `images: { unoptimized: true }`. Các icon hiện tại dùng thẻ `<img>` trỏ trực tiếp tới `/images/...` trong thư mục `public/images/`.
- **Scripts (`package.json`):**
  - `npm run dev` (`next dev`)
  - `npm run build` (`next build`)
  - `npm run start` (`next start`)
  - `npm run lint` (`next lint`)
  - `npm run typecheck` (`tsc --noEmit`)

---

## 2. Cấu trúc thư mục

```text
├── public/images/                 # Logo, favicon, icon thời tiết (.webp) và icon UI (.svg)
├── src/
│   ├── app/
│   │   ├── globals.css            # Toàn bộ CSS layout, glassmorphism, animation, responsive
│   │   ├── layout.tsx             # RootLayout, metadata ("Weather app"), favicon
│   │   └── page.tsx               # Entry page render <WeatherApp />
│   ├── components/
│   │   ├── WeatherApp.tsx         # Root client component quản lý toàn bộ state & data flow
│   │   ├── Header.tsx             # Thanh header cố định + dropdown Settings (Toggle Favourite)
│   │   ├── SearchBar.tsx          # Form tìm kiếm địa điểm
│   │   ├── FavouriteList.tsx      # Thanh danh sách địa điểm yêu thích (lưu localStorage)
│   │   ├── CurrentWeatherCard.tsx # Hero card thời tiết + Canvas hiệu ứng + 4 thẻ chỉ số
│   │   ├── DailyForecast.tsx      # Dự báo 7 ngày với thanh nhiệt độ min-max
│   │   └── HourlyForecast.tsx     # Dự báo 24 giờ theo ngày được chọn + dropdown chọn ngày
│   ├── services/
│   │   └── weatherApi.ts          # Gọi OpenStreetMap Nominatim & Open-Meteo API
│   ├── types/
│   │   └── weather.ts             # TypeScript interfaces cho Location & WeatherResponse
│   └── utils/
│       ├── weatherStatus.ts       # Map WMO weather_code -> đường dẫn icon .webp
│       ├── weatherCanvas.ts       # Engine vẽ hiệu ứng thời tiết 2D Canvas (High-DPI)
│       └── tilt3d.ts              # Hiệu ứng nghiêng 3D theo chuột & glare (--mouse-x, --mouse-y)
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. Luồng dữ liệu & Quản lý State

Toàn bộ state ứng dụng tập trung tại [`WeatherApp`](src/components/WeatherApp.tsx) (`"use client"`):

1. **State chính:**
   - `location: Location | null` — Địa điểm đang xem (`name`, `lat`, `lon`).
   - `weather: WeatherResponse | null` — Dữ liệu trả về từ Open-Meteo.
   - `selectedDayIndex: number` (mặc định `0`) — Ngày đang chọn (`0` là hôm nay, `1..6` là các ngày tiếp theo). Dùng chung giữa `DailyForecast` và `HourlyForecast`, đồng thời quyết định dữ liệu hiển thị ở `CurrentWeatherCard`.
   - `isLoading: boolean` — Trạng thái loading khi tìm kiếm hoặc chọn favourite.
   - `showFavourites: boolean` — Ẩn/hiện thanh `FavouriteList`.
   - `favourites: FavouriteLocation[]` — Danh sách yêu thích, đồng bộ với `localStorage` qua key `"favorite-locations"`.

2. **API bên ngoài ([`src/services/weatherApi.ts`](src/services/weatherApi.ts)):**
   - **Geocoding (`getLocationCoords(query)`):**
     - Endpoint: `https://nominatim.openstreetmap.org/search?q=<query>&format=jsonv2`
     - Trả về phần tử đầu tiên `data[0]` hoặc `null`.
   - **Dự báo thời tiết (`getWeather(lat, lon)`):**
     - Endpoint: `https://api.open-meteo.com/v1/forecast`
     - Tham số:
       - `current`: `temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code`
       - `hourly`: `temperature_2m,weather_code,relative_humidity_2m`
       - `daily`: `weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_sum,wind_speed_10m_max`
       - `timezone`: `"Asia/Bangkok"` (đang hardcode).

3. **Logic `heroCurrent` trong `WeatherApp.tsx`:**
   - Khi `selectedDayIndex === 0`: dùng trực tiếp `weather.current`.
   - Khi `selectedDayIndex > 0`: tổng hợp từ `daily[selectedDayIndex]` và trung bình độ ẩm 24h của ngày đó trong `hourly.relative_humidity_2m`, với `time` giả lập `${dateStr}T12:00`.

---

## 4. Mô tả chi tiết Giao diện (UI & UX)

### 4.1. Ngôn ngữ thiết kế & Màu sắc
- **Theme:** Dark mode chủ đạo với nền xanh tím đậm `hsl(243, 96%, 9%)` (`body`) và chữ trắng `#fff`.
- **Phong cách thẻ (Glassmorphism):** Các khối nội dung chính dùng nền bán trong suốt (`rgba(255, 255, 255, 0.05)` đến `0.08`), `backdrop-filter: blur(16px) saturate(180%)`, viền sáng mảnh `1px solid rgba(255, 255, 255, 0.14–0.18)` và đổ bóng đa lớp kèm `inset 0 1px 0` tạo hiệu ứng cạnh kính nổi.
- **Màu nhấn (Accent):**
  - Xanh dương trời: `#38bdf8` / `#7dd3fc` (trạng thái active, icon, điểm nhấn "Now", gió).
  - Tím indigo: `hsl(233, 67%, 56%)`, `#7D5FFF`, `#818cf8` (nút Search, Save to favorites, hover glow).
  - Cam ấm / Vàng: `#fb923c`, `#facc15` (cảnh báo ấm hơn, thanh dải nhiệt độ).

### 4.2. Bố cục tổng thể (Layout Grid)
- **`header`:** Cố định (`position: fixed; top: 0`), rộng `min(1300px, 92%)`, nền mờ `hsla(243, 96%, 9%, 0.905)` + `backdrop-filter: blur(6px)`. Bên trái là logo, bên phải là nút `Settings` mở dropdown chứa nút `⭐ Show Favourite`.
- **`main`:** Rộng `min(1300px, 92%)`, `margin: 90px auto 32px`.
  - **Desktop (> 1024px):** CSS Grid 2 cột: `minmax(0, 1fr)` (cột trái) và `minmax(320px, 400px)` (cột phải), `gap: 24px`.
    - Hàng 1–2 (trải hết 2 cột `1 / -1`): Tiêu đề `#title` (*"How's the sky looking today?"*, `clamp(1.85rem, 4vw, 3.4rem)`) và `SearchBar` (input + nút Search).
    - Cột trái (`1 / 2`): `FavouriteList` (khi bật) → `CurrentWeatherCard` (Hero + 4 thẻ chỉ số) → `DailyForecast` (7 ngày).
    - Cột phải (`2 / 3`, `grid-row: 3 / 6`): `HourlyForecast` kéo dài song song với cụm thời tiết hiện tại và dự báo ngày.

### 4.3. Chi tiết từng thành phần giao diện
1. **`Header` (`Header.tsx`):**
   - Logo `/images/logo.svg` (cao `35px`, mobile `28px`).
   - Dropdown `#settings`: bấm để mở/đóng `.settings-content`, tự đóng khi click ra ngoài (`document` click listener).
2. **`SearchBar` (`SearchBar.tsx`):**
   - Thanh tìm kiếm `.search` (`max-width: 450px`, cao `44px`) có icon kính lúp + input `"Search for a place..."`, phát sáng nhẹ khi `:focus-within`.
   - Nút `#btn-search` hiển thị `"..."` và `disabled` khi `isLoading = true`.
3. **`FavouriteList` (`FavouriteList.tsx`):**
   - Thanh cuộn ngang cao `70px` (chỉ render khi `visible === true`).
   - Mỗi item là nút tên địa điểm (`.btn-location`) kèm nút xóa tròn đỏ `×` (`.btn-delete`) ở góc trên phải (hiện khi hover trên desktop, luôn hiện trên `<= 1024px`). Nếu rỗng hiển thị `"No favorites"`.
4. **`CurrentWeatherCard` (`CurrentWeatherCard.tsx`):**
   - **Hero Box (`.sec1-main-box`, `min-height: 240px`):**
     - Có hiệu ứng **3D Tilt** (`attach3DTilt(..., 8)`) và **Specular Glare** (`::before` dùng `--mouse-x`, `--mouse-y`).
     - Lớp nền `<canvas className="hero-weather-canvas">` chạy hiệu ứng thời tiết động theo `weather_code` và ngày/đêm (`isNightTime`: `< 6h` hoặc `>= 18h`) qua `startWeatherCanvas`:
       - `sunny`: tia nắng + hạt bụi sáng (ban ngày) hoặc bầu trời tối + sao lấp lánh 4 cánh (ban đêm).
       - `partly-cloudy` / `overcast`: các cụm mây trôi ngang có viền sáng.
       - `fog`: các dải sóng sương mù chuyển động ngược chiều nhau.
       - `drizzle` / `rain`: hạt mưa rơi nghiêng 1–2 lớp (xa/gần).
       - `storm`: mưa lớn + chớp sáng + tia sét phân nhánh ngẫu nhiên.
       - `snow`: bông tuyết rơi lắc lư theo hàm sin (2 lớp xa/gần).
     - Bên trái: Tên địa điểm, ngày định dạng `Weekday, Day Month, Year`, và nút `⭐ Save to favorites` (khi có dữ liệu).
     - Bên phải: Icon thời tiết lớn (hiệu ứng `@keyframes float` nổi 3D `translateZ(50px)`) và nhiệt độ lớn (`clamp(3rem, 6vw, 5rem)`).
   - **4 Thẻ chỉ số (`.sec1-parameter`, grid 4 cột trên desktop):**
     - Mỗi thẻ đều gắn `attach3DTilt(..., 5)` và glare hover.
     - **Feels Like (`#feelsLike`):** Nhiệt độ cảm nhận, icon nhiệt kế đổi màu theo chênh lệch nhiệt (`warmer` cam / `cooler` xanh / `similar` tím nhạt), badge text (`+X° Warmer`, `-X° Cooler`, `Similar`) và thanh meter.
     - **Humidity (`#humidty`):** Icon giọt nước, phần trăm độ ẩm và thanh meter màu cyan.
     - **Wind (`#wind`):** Tốc độ gió (`km/h`) và **la bàn gió SVG** (`.wind-compass`) có kim quay theo góc tính từ tốc độ gió và animation đung đưa (`windSway`) nhanh dần theo sức gió.
     - **Precipitation (`#precipitation`):** Lượng mưa (`mm`) và thanh meter màu indigo.
5. **`DailyForecast` (`DailyForecast.tsx`):**
   - Grid 7 cột đều nhau (`.sec2-daily`), mỗi ô là một `<button>` có `aria-pressed` cho phép click để đổi `selectedDayIndex` (ô đang chọn có class `.is-active` phát sáng viền xanh `#38bdf8`).
   - Hiển thị: Tên thứ (`Today` cho ngày 0), icon thời tiết (lơ lửng khi hover), thanh **Temperature Range Track** (gradient xanh → vàng → cam định vị tương đối theo `weekMin`–`weekMax` toàn tuần, ngày `Today` có thêm chấm sáng trắng ở giữa), và cặp nhiệt độ Max / Min.
   - Khi chưa có dữ liệu (`daily === null`), render 7 thẻ placeholder với `--°`.
6. **`HourlyForecast` (`HourlyForecast.tsx`):**
   - Header gồm tiêu đề `"Hourly forecast"` và `<details className="drop-day">` để chọn 1 trong 7 ngày (đồng bộ với `selectedDayIndex`).
   - Danh sách cuộn dọc (`.sec3-hourly`, `max-height: 560px`) hiển thị 24 khung giờ của ngày đang chọn.
   - Giờ hiện tại của hôm nay (`selectedDayIndex === 0 && hour === currentHour`) được highlight bằng class `.is-now` và badge `"Now"` có chấm xanh phát sáng.
   - Khi chưa có dữ liệu, render 8 dòng placeholder `--` / `--°`.

### 4.4. Responsive Breakpoints ([`src/app/globals.css`](src/app/globals.css))
- **`<= 1024px` (Tablet / Laptop nhỏ):** `main` chuyển thành 1 cột; `HourlyForecast` xuống dưới `DailyForecast`; nút xóa trên `FavouriteList` luôn hiển thị; `DailyForecast` dùng `repeat(auto-fit, minmax(105px, 1fr))`.
- **`<= 640px` (Mobile):** Header thu gọn (`logo` cao `28px`); Hero card xếp dọc căn giữa; 4 thẻ chỉ số chuyển thành grid 2×2; `DailyForecast` chuyển thành grid 3 cột.
- **`<= 420px` (Màn hình nhỏ):** Thanh tìm kiếm và nút `Search` xếp dọc, nút `Search` rộng `100%`.

---

## 5. Lưu ý kỹ thuật & Điểm cần biết khi chỉnh sửa

- **Thông báo lỗi/trạng thái:** `WeatherApp.tsx` hiện đang dùng `window.alert(...)` cho các trường hợp không tìm thấy địa điểm, lỗi API hoặc thao tác favourite.
- **Timezone:** `getWeather` đang cố định `timezone: "Asia/Bangkok"`.
- **Typo ID CSS:** Thẻ độ ẩm trong `CurrentWeatherCard.tsx` và `globals.css` đang dùng `id="humidty"` (thiếu chữ `i`).
- **Placeholder ban đầu:** Khi mới mở trang (`weather === null`), app không tự fetch mặc định một thành phố nào mà hiển thị giao diện placeholder (`---`, `--°`, `PLACEHOLDER_DAYS`, 8 dòng giờ trống) cho đến khi người dùng tìm kiếm hoặc chọn từ Favourite.
- **Tài nguyên tĩnh:** Kiểm tra thư mục `public/images/` trước khi đổi tên hoặc thêm icon thời tiết mới.
