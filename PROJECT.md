# Simple Trading Journal

## 1. Product

Simple Trading Journal adalah web app untuk mencatat trade, melakukan review, dan melihat statistik dasar performa trading.

Fokus utama aplikasi:

* pencatatan trade
* evaluasi kualitas eksekusi
* melihat statistik trading
* membangun kebiasaan review

Aplikasi bukan platform trading dan tidak terhubung langsung ke broker.

---

## 2. Target User

Trader individu yang ingin memiliki jurnal trading sederhana tanpa fitur kompleks.

User utama hanya membutuhkan:

* mencatat trade
* melihat histori trade
* mengevaluasi trade
* melihat performa dasar

---

## 3. MVP

Fitur MVP:

### Authentication

* Register
* Login
* Logout
* Protected dashboard

### Trade Journal

User bisa:

* tambah trade
* edit trade
* hapus trade
* melihat daftar trade
* melihat detail trade

Data trade minimal:

* Symbol
* Direction: Long / Short
* Entry Price
* Stop Loss
* Take Profit
* Risk Percentage
* Result dalam R
* Status: Win / Loss / BE
* Setup
* Notes
* Trade Date

Optional:

* Screenshot URL

### Trade Review

Setiap trade bisa memiliki review sederhana:

* Apakah mengikuti trading plan?
* Apakah setup valid?
* Apakah risk sesuai rule?
* Execution score 1–5
* Mistake
* Lesson learned

### Dashboard

Dashboard menampilkan:

* Total trades
* Win rate
* Total R
* Average R
* Wins
* Losses
* Break even
* Recent trades

Tidak perlu analytics kompleks pada MVP.

---

## 4. Main User Flow

```text
Register / Login
↓
Dashboard
↓
Add Trade
↓
Trade Saved
↓
Trade Detail
↓
Review Trade
↓
Statistics Updated
```

Secondary flow:

```text
Dashboard
↓
Trade History
↓
Select Trade
↓
View / Edit / Delete
```

---

## 5. Pages

```text
/
├── login
├── register
├── dashboard
├── trades
│   ├── new
│   └── [id]
└── settings
```

### Dashboard

Isi:

* summary cards
* recent trades
* quick action "Add Trade"

### Trades

Isi:

* table/list trade
* filter sederhana
* search symbol
* button Add Trade

### New Trade

Form untuk membuat trade.

### Trade Detail

Menampilkan:

* trade information
* trade review
* edit
* delete

### Settings

MVP hanya:

* basic profile
* logout

---

## 6. Data Model

### User

```text
id
email
created_at
```

### Trade

```text
id
user_id

symbol
direction

entry_price
stop_loss
take_profit

risk_percentage
result_r
result

setup
notes
screenshot_url

trade_date
created_at
updated_at
```

`result`:

```text
win
loss
breakeven
```

`direction`:

```text
long
short
```

### TradeReview

```text
id
trade_id
user_id

followed_plan
valid_setup
followed_risk_rule

execution_score

mistake
lesson

created_at
updated_at
```

Relation:

```text
User
1 ───── N Trade

Trade
1 ───── 0..1 TradeReview
```

---

## 7. Tech Stack

Gunakan:

```text
Next.js
TypeScript
Tailwind CSS
shadcn/ui
Supabase
PostgreSQL
```

Authentication:

```text
Supabase Auth
```

Database:

```text
Supabase PostgreSQL
```

Deployment:

```text
Vercel
```

Jangan menambah dependency baru kecuali benar-benar diperlukan.

---

## 8. Architecture Rules

Gunakan Next.js App Router.

Default ke Server Components.

Gunakan Client Components hanya untuk:

* form interaction
* dialog
* interactive filters
* state UI

Pisahkan domain berdasarkan feature jika mulai membesar.

Contoh:

```text
app/

components/
  ui/
  shared/

features/
  trades/
  dashboard/
  auth/

lib/
  supabase/
  utils/

types/
```

Jangan membuat abstraction sebelum benar-benar dibutuhkan.

Prefer implementasi sederhana dan explicit.

---

## 9. Database Rules

Semua data trade harus terkait dengan `user_id`.

User hanya boleh:

* membaca datanya sendiri
* membuat datanya sendiri
* mengubah datanya sendiri
* menghapus datanya sendiri

Gunakan Supabase Row Level Security.

Tidak boleh mengandalkan filtering frontend untuk authorization.

---

## 10. UI Direction

Design:

```text
Minimal
Clean
Dark-first
Dashboard focused
Low visual noise
```

Gunakan shadcn/ui sebagai basis component.

Prioritaskan:

* readability
* spacing konsisten
* data hierarchy jelas
* responsive layout

Hindari:

* gradient berlebihan
* animation yang tidak perlu
* dekorasi berlebihan
* dashboard terlalu padat

Desktop menjadi fokus utama tetapi tetap responsive untuk mobile.

---

## 11. Development Phases

### Phase 1 - Foundation

* setup project
* setup Supabase
* authentication
* protected routes
* base layout
* database schema
* RLS

Definition of done:

User bisa register, login, dan masuk dashboard.

---

### Phase 2 - Trade Journal

Implement:

* create trade
* trade list
* trade detail
* edit trade
* delete trade

Definition of done:

User bisa melakukan CRUD trade secara lengkap.

---

### Phase 3 - Trade Review

Implement:

* review form
* execution score
* mistake
* lesson learned
* trading rule checklist

Definition of done:

Setiap trade bisa direview.

---

### Phase 4 - Dashboard

Implement:

* total trades
* win rate
* total R
* average R
* wins
* losses
* break even
* recent trades

Gunakan data trade user.

Definition of done:

Dashboard merefleksikan data trading user secara benar.

---

### Phase 5 - Polish

Implement hanya setelah core feature stabil:

* loading state
* error state
* empty state
* responsive improvement
* basic filters
* search
* confirmation dialog sebelum delete

---

## 12. Calculation Rules

Win Rate:

```text
wins / total closed trades × 100
```

Total R:

```text
sum(result_r)
```

Average R:

```text
total R / total trades
```

Break-even tetap dihitung sebagai trade tetapi bukan win atau loss.

Jangan menyimpan statistik agregat di database pada MVP.

Hitung statistik dari trade data agar tidak terjadi synchronization issue.

---

## 13. Out of Scope

Jangan implement pada MVP:

* broker integration
* automatic trade import
* MT5 integration
* TradingView integration
* AI analysis
* AI coach
* economic calendar
* live market data
* social features
* leaderboard
* copy trading
* strategy backtester
* complex charting
* subscription
* payment
* multi-account trading
* prop firm management
* advanced risk simulator

Fitur tersebut hanya boleh dibuat jika diminta secara eksplisit setelah MVP selesai.

---

## 14. Engineering Principles

Prioritas:

```text
Correctness
↓
Simplicity
↓
Maintainability
↓
Performance
↓
Extra features
```

Jangan over-engineer.

Jangan membuat abstraction untuk kemungkinan kebutuhan masa depan.

Gunakan pattern yang sudah ada di project.

Prefer minimal diff.

Satu feature harus selesai dan stabil sebelum menambah feature berikutnya.

---

## 15. Initial Implementation Order

Urutan pengerjaan:

```text
1. Initialize project
2. Supabase connection
3. Authentication
4. Protected layout
5. Database schema
6. RLS
7. Create Trade
8. Trade History
9. Trade Detail
10. Edit/Delete Trade
11. Trade Review
12. Dashboard Statistics
13. Polish
```

AI coding assistant harus mengikuti urutan ini kecuali user secara eksplisit meminta task lain.
