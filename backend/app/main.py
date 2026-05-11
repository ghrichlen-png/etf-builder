from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, backtest, funds, holdings, screener

app = FastAPI(title="ETF Builder API", version="0.1.0", docs_url="/docs")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(funds.router, prefix="/funds", tags=["funds"])
app.include_router(holdings.router, prefix="/funds", tags=["holdings"])
app.include_router(screener.router, prefix="/screener", tags=["screener"])
app.include_router(backtest.router, prefix="/backtest", tags=["backtest"])


@app.get("/health", tags=["meta"])
async def health():
    return {"status": "ok"}
