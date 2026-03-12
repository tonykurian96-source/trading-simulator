import httpx
import yfinance as yf
import pandas as pd
from core.config import settings
from fastapi import HTTPException
import asyncio
from concurrent.futures import ThreadPoolExecutor

executor = ThreadPoolExecutor(max_workers=10)

TWELVEDATA_BASE = "https://twelve-data1.p.rapidapi.com"
ALPHAVANTAGE_BASE = "https://www.alphavantage.co/query"
NEWS_BASE = "https://newsapi.org/v2"

RAPID_HEADERS = {
    "X-RapidAPI-Key": settings.RAPID_API_KEY,
    "X-RapidAPI-Host": settings.TWELVEDATA_API_HOST,
}

CHART_INTERVAL_MAP = {
    "1D": ("5min", 78),
    "1M": ("1day", 22),
    "6M": ("1day", 130),
    "1Y": ("1week", 52),
    "5Y": ("1month", 60),
    "MAX": ("1month", 120),
}
MOCK_STOCKS = [
    {"symbol": "AAPL", "name": "Apple Inc.", "price": 175.50, "change": 1.25, "change_pct": 0.72},
    {"symbol": "TSLA", "name": "Tesla, Inc.", "price": 240.30, "change": -2.10, "change_pct": -0.86},
    {"symbol": "MSFT", "name": "Microsoft Corporation", "price": 380.10, "change": 3.45, "change_pct": 0.91},
    {"symbol": "GOOGL", "name": "Alphabet Inc.", "price": 142.20, "change": 0.55, "change_pct": 0.39},
    {"symbol": "AMZN", "name": "Amazon.com, Inc.", "price": 178.40, "change": -0.30, "change_pct": -0.17},
]


async def get_stock_quote(symbol: str) -> dict:
    # Try yfinance first as it's free and reliable
    try:
        loop = asyncio.get_event_loop()
        ticker = yf.Ticker(symbol)
        # info is slow, use fast_info or history(period='1d')
        df = await loop.run_in_executor(executor, lambda: ticker.history(period='1d'))
        if not df.empty:
            info = ticker.info
            price = df['Close'].iloc[-1]
            prev_close = info.get('previousClose', price)
            change = price - prev_close
            change_pct = (change / prev_close) * 100 if prev_close else 0
            
            return {
                "symbol": symbol.upper(),
                "name": info.get('longName', symbol.upper()),
                "price": float(price),
                "open": float(df['Open'].iloc[-1]),
                "high": float(df['High'].iloc[-1]),
                "low": float(df['Low'].iloc[-1]),
                "volume": int(df['Volume'].iloc[-1]),
                "previous_close": float(prev_close),
                "change": float(change),
                "change_pct": float(change_pct),
                "fifty_two_week_high": float(info.get('fiftyTwoWeekHigh', price)),
                "fifty_two_week_low": float(info.get('fiftyTwoWeekLow', price)),
            }
    except Exception as e:
        print(f"DEBUG: yfinance quote error for {symbol}: {e}")

    # Fallback to RapidAPI (Twelve Data)
    if settings.RAPID_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(f"{TWELVEDATA_BASE}/quote",
                                     headers=RAPID_HEADERS,
                                     params={"symbol": symbol, "interval": "1day"})
                if r.status_code == 200:
                    data = r.json()
                    if "code" not in data:
                        return {
                            "symbol": data.get("symbol"),
                            "name": data.get("name"),
                            "price": float(data.get("close") or 0),
                            "open": float(data.get("open") or 0),
                            "high": float(data.get("high") or 0),
                            "low": float(data.get("low") or 0),
                            "volume": data.get("volume"),
                            "previous_close": float(data.get("previous_close") or 0),
                            "change": float(data.get("change") or 0),
                            "change_pct": float(data.get("percent_change") or 0),
                            "fifty_two_week_high": float((data.get("fifty_two_week") or {}).get("high") or 0),
                            "fifty_two_week_low": float((data.get("fifty_two_week") or {}).get("low") or 0),
                        }
        except Exception:
            pass

    # Fallback to Alpha Vantage
    if settings.ALPHAVANTAGE_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(ALPHAVANTAGE_BASE,
                                     params={"function": "GLOBAL_QUOTE", "symbol": symbol,
                                             "apikey": settings.ALPHAVANTAGE_API_KEY})
                if r.status_code == 200:
                    data = r.json().get("Global Quote", {})
                    if data:
                        return {
                            "symbol": data.get("01. symbol"),
                            "name": symbol,
                            "price": float(data.get("05. price") or 0),
                            "open": float(data.get("02. open") or 0),
                            "high": float(data.get("03. high") or 0),
                            "low": float(data.get("04. low") or 0),
                            "volume": data.get("06. volume"),
                            "previous_close": float(data.get("08. previous close") or 0),
                            "change": float(data.get("09. change") or 0),
                            "change_pct": float((data.get("10. change percent") or "0%").strip("%")),
                            "fifty_two_week_high": float(data.get("03. high") or 0),
                            "fifty_two_week_low": float(data.get("04. low") or 0),
                        }
        except Exception:
            pass

    # Final mock fallback
    mock = next((s for s in MOCK_STOCKS if s["symbol"] == symbol.upper()), MOCK_STOCKS[0])
    return {
        "symbol": mock["symbol"],
        "name": mock["name"],
        "price": mock["price"],
        "open": mock["price"] - 1,
        "high": mock["price"] + 2,
        "low": mock["price"] - 2,
        "volume": "1000000",
        "previous_close": mock["price"] - mock["change"],
        "change": mock["change"],
        "change_pct": mock["change_pct"],
        "fifty_two_week_high": mock["price"] + 50,
        "fifty_two_week_low": mock["price"] - 50,
    }


async def get_chart_data(symbol: str, range_key: str = "1M") -> list:
    # Try yfinance
    try:
        y_range_map = {"1D": "1d", "1M": "1mo", "6M": "6mo", "1Y": "1y", "5Y": "5y", "MAX": "max"}
        y_range = y_range_map.get(range_key, "1mo")
        loop = asyncio.get_event_loop()
        ticker = yf.Ticker(symbol)
        df = await loop.run_in_executor(executor, lambda: ticker.history(period=y_range))
        if not df.empty:
            return [
                {
                    "datetime": str(date),
                    "open": float(row["Open"]),
                    "high": float(row["High"]),
                    "low": float(row["Low"]),
                    "close": float(row["Close"]),
                    "volume": int(row["Volume"]),
                }
                for date, row in df.iterrows()
            ]
    except Exception as e:
        print(f"DEBUG: yfinance chart error for {symbol}: {e}")

    # Fallback to RapidAPI
    if settings.RAPID_API_KEY:
        try:
            interval, outputsize = CHART_INTERVAL_MAP.get(range_key, ("1day", 30))
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(f"{TWELVEDATA_BASE}/time_series",
                                     headers=RAPID_HEADERS,
                                     params={"symbol": symbol, "interval": interval, "outputsize": outputsize})
                if r.status_code == 200:
                    data = r.json()
                    return [
                        {
                            "datetime": v["datetime"],
                            "open": float(v["open"]),
                            "high": float(v["high"]),
                            "low": float(v["low"]),
                            "close": float(v["close"]),
                            "volume": int(v["volume"]),
                        }
                        for v in reversed(data.get("values", []))
                    ]
        except Exception:
            pass

    # Final mock fallback
    import random
    from datetime import datetime, timedelta
    mock_data = []
    base_price = 150.0
    count = 30
    for i in range(count):
        date = (datetime.now() - timedelta(days=count-i)).strftime("%Y-%m-%d")
        base_price += random.uniform(-2, 2)
        mock_data.append({
            "datetime": date, "open": base_price - 1, "high": base_price + 1,
            "low": base_price - 1.5, "close": base_price, "volume": 500000
        })
    return mock_data


async def search_symbols(query: str) -> list:
    # Try RapidAPI
    if settings.RAPID_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(f"{TWELVEDATA_BASE}/symbol_search",
                                     headers=RAPID_HEADERS,
                                     params={"symbol": query})
                if r.status_code == 200:
                    data = r.json()
                    return [
                        {"symbol": i["symbol"], "name": i["instrument_name"], "exchange": i["exchange"]}
                        for i in data.get("data", [])[:10]
                    ]
        except Exception:
            pass

    # Try Alpha Vantage
    if settings.ALPHAVANTAGE_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(ALPHAVANTAGE_BASE,
                                     params={"function": "SYMBOL_SEARCH", "keywords": query,
                                             "apikey": settings.ALPHAVANTAGE_API_KEY})
                if r.status_code == 200:
                    data = r.json().get("bestMatches", [])
                    return [
                        {"symbol": i["1. symbol"], "name": i["2. name"], "exchange": i["4. region"]}
                        for i in data[:10]
                    ]
        except Exception:
            pass

    # Mock search fallback
    return [s for s in MOCK_STOCKS if query.upper() in s["symbol"] or query.lower() in s["name"].lower()]


async def get_financial_news(query: str = "stock market") -> list:
    if settings.NEWS_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(f"{NEWS_BASE}/everything",
                                     params={"q": query, "language": "en", "sortBy": "publishedAt",
                                             "pageSize": 20, "apiKey": settings.NEWS_API_KEY})
                r.raise_for_status()
            articles = r.json().get("articles", [])
            if isinstance(articles, list):
                return [
                    {
                        "id": str(i),
                        "title": a.get("title"),
                        "description": a.get("description"),
                        "url": a.get("url"),
                        "source": a.get("source", {}).get("name") if isinstance(a.get("source"), dict) else "Unknown",
                        "published_at": a.get("publishedAt"),
                        "image_url": a.get("urlToImage"),
                    }
                    for i, a in enumerate(articles)
                    if a.get("title") and "[Removed]" not in a.get("title", "")
                ]
        except Exception:
            pass

    # Mock news fallback
    return [
        {
            "id": "1", "title": "Market hits all-time High", "description": "Stocks surged today as inflation data cooled...",
            "url": "#", "source": "Demo News", "published_at": "2024-03-10T12:00:00Z", "image_url": None
        },
        {
            "id": "2", "title": "Tech Stocks Rally", "description": "Artificial intelligence remains the top driver for growth...",
            "url": "#", "source": "Finance Today", "published_at": "2024-03-11T09:00:00Z", "image_url": None
        }
    ]


async def get_company_overview(symbol: str) -> dict:
    if settings.ALPHAVANTAGE_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(ALPHAVANTAGE_BASE,
                                     params={"function": "OVERVIEW", "symbol": symbol,
                                             "apikey": settings.ALPHAVANTAGE_API_KEY})
                r.raise_for_status()
            data = r.json()
            if data and "Symbol" in data:
                return data
        except Exception:
            pass

    # Mock overview fallback
    return {
        "Symbol": symbol.upper(),
        "Name": f"{symbol.upper()} Corp",
        "Description": f"This is a sample description for {symbol.upper()}. The application is currently in Demo Mode or the API rate limit was reached.",
        "Sector": "Technology",
        "Industry": "Software",
    }
