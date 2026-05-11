from typing import Any, Dict, List, Optional

import httpx

from app.core.config import settings


class FMPService:
    def __init__(self) -> None:
        self.base_url = settings.FMP_BASE_URL
        self.api_key = settings.FMP_API_KEY

    def _params(self, extra: Optional[Dict] = None) -> Dict:
        p = {"apikey": self.api_key}
        if extra:
            p.update(extra)
        return p

    async def get_quote(self, symbol: str) -> Optional[Dict]:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(
                f"{self.base_url}/quote/{symbol}", params=self._params()
            )
            r.raise_for_status()
            data = r.json()
            return data[0] if data else None

    async def get_profile(self, symbol: str) -> Optional[Dict]:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(
                f"{self.base_url}/profile/{symbol}", params=self._params()
            )
            r.raise_for_status()
            data = r.json()
            return data[0] if data else None

    async def search(self, query: str, limit: int = 20) -> List[Dict]:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(
                f"{self.base_url}/search",
                params=self._params({"query": query, "limit": limit}),
            )
            r.raise_for_status()
            return r.json()

    async def get_stock_screener(self, filters: Dict[str, Any]) -> List[Dict]:
        async with httpx.AsyncClient(timeout=15) as client:
            r = await client.get(
                f"{self.base_url}/stock-screener",
                params=self._params(filters),
            )
            r.raise_for_status()
            return r.json()

    async def get_historical_prices(
        self, symbol: str, from_date: str, to_date: str
    ) -> List[Dict]:
        async with httpx.AsyncClient(timeout=15) as client:
            r = await client.get(
                f"{self.base_url}/historical-price-full/{symbol}",
                params=self._params({"from": from_date, "to": to_date}),
            )
            r.raise_for_status()
            return r.json().get("historical", [])


fmp = FMPService()
