# Trading Simulator — Full Stack

**Backend:** Python FastAPI · **Frontend:** React + Material UI · **Database:** MySQL

---

## Project Structure
```
trading-simulator/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── core/
│   │   ├── config.py        # Settings from .env
│   │   ├── database.py      # SQLAlchemy engine + session
│   │   └── security.py      # JWT, bcrypt, auth dependency
│   ├── models/
│   │   ├── user.py
│   │   ├── portfolio.py
│   │   ├── transaction.py
│   │   └── news.py
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── user.py
│   │   ├── trade.py
│   │   └── news.py
│   ├── routers/
│   │   ├── auth.py          # /api/auth/*
│   │   ├── users.py         # /api/users/*
│   │   ├── stocks.py        # /api/stocks/*
│   │   ├── portfolio.py     # /api/portfolio/*
│   │   ├── news.py          # /api/news/*
│   │   └── dashboard.py     # /api/dashboard/*
│   └── services/
│       ├── email_service.py
│       ├── stock_service.py  # TwelveData, AlphaVantage, NewsAPI
│       └── trade_service.py  # Buy/sell logic
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── context/AuthContext.js
        ├── services/api.js      # Axios instance + interceptors
        ├── components/layout/Layout.js
        └── pages/
            ├── LandingPage.js
            ├── LoginPage.js
            ├── RegisterPage.js
            ├── ForgotPasswordPage.js
            ├── ResetPasswordPage.js
            ├── DashboardPage.js
            ├── PortfolioPage.js
            ├── TradePage.js
            ├── NewsPage.js
            ├── TransactionsPage.js
            └── SettingsPage.js
```

---

## Backend Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create MySQL database
mysql -u root -p -e "CREATE DATABASE trading_simulator;"

# 4. Configure environment
cp .env.example .env
# Edit .env with your credentials

# 5. Run server (auto-creates tables on first start)
uvicorn main:app --reload --port 8000
```

Swagger UI → http://localhost:8000/api/docs

---

## Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start dev server
npm start
```

App → http://localhost:3000

---

## API Keys Required

| Service | Used For | Get At |
|---------|----------|--------|
| RapidAPI / TwelveData | Stock quotes & charts | rapidapi.com |
| Alpha Vantage | Company overview | alphavantage.co |
| NewsAPI | Financial news | newsapi.org |
| Gmail App Password | Email verification | myaccount.google.com |

---

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| GET | `/api/auth/verify?token=` | Verify email |
| POST | `/api/auth/login` | Login → JWT |
| POST | `/api/auth/forgot-password` | Send reset email |
| POST | `/api/auth/reset-password` | Reset with token |

### Users
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users/me` | Get profile |
| PATCH | `/api/users/me` | Update name |
| POST | `/api/users/me/change-password` | Change password |
| DELETE | `/api/users/me` | Delete account |

### Stocks
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/stocks/quote/{symbol}` | Real-time quote |
| GET | `/api/stocks/chart/{symbol}?range=1M` | Price chart |
| GET | `/api/stocks/search?q=apple` | Symbol search |
| GET | `/api/stocks/overview/{symbol}` | Company info |

### Portfolio & Trading
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/portfolio/` | Portfolio summary |
| POST | `/api/portfolio/trade` | Execute trade |
| GET | `/api/portfolio/transactions` | History |

### News
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/news/` | News feed |
| POST | `/api/news/like/{id}` | Toggle like |
| POST | `/api/news/comment/{id}` | Post comment |
| GET | `/api/news/comments/{id}` | Get comments |

### Dashboard
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard/` | Overview + recent activity |
