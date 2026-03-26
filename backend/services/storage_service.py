from __future__ import annotations

import os
from typing import Any, Dict, List, Optional

from motor.motor_asyncio import AsyncIOMotorClient


class StorageService:
    def __init__(self) -> None:
        self._memory_profiles: List[Dict[str, Any]] = []
        self._mongo_client: Optional[AsyncIOMotorClient] = None
        self._collection = None

        mongo_uri = os.getenv("MONGODB_URI", "").strip()
        if mongo_uri:
            db_name = os.getenv("MONGODB_DB", "auto_resume_builder")
            self._mongo_client = AsyncIOMotorClient(mongo_uri)
            self._collection = self._mongo_client[db_name]["profiles"]

    async def save_profile(self, payload: Dict[str, Any]) -> None:
        if self._collection is not None:
            await self._collection.insert_one(payload)
            return

        # Fallback for demo mode when MongoDB is not configured.
        self._memory_profiles.append(payload)

    async def get_all_profiles(self) -> List[Dict[str, Any]]:
        if self._collection is not None:
            items = []
            async for item in self._collection.find({}, {"_id": 0}):
                items.append(item)
            return items

        return self._memory_profiles
