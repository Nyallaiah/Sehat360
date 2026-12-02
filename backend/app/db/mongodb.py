import logging
from typing import Dict, List, Any, Optional
import uuid
from datetime import datetime

logger = logging.getLogger("sehat360.db")

class InMemoryCollection:
    """In-memory fallback collection replicating basic MongoDB operations."""
    def __init__(self, name: str):
        self.name = name
        self.data: List[Dict[str, Any]] = []

    async def insert_one(self, document: Dict[str, Any]):
        doc = dict(document)
        if "_id" not in doc:
            doc["_id"] = str(uuid.uuid4())
        doc["created_at"] = doc.get("created_at", datetime.utcnow().isoformat())
        self.data.append(doc)
        class InsertResult:
            inserted_id = doc["_id"]
        return InsertResult()

    async def find_one(self, filter_dict: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for doc in self.data:
            match = True
            for k, v in filter_dict.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                return dict(doc)
        return None

    def find(self, filter_dict: Optional[Dict[str, Any]] = None):
        filter_dict = filter_dict or {}
        results = []
        for doc in self.data:
            match = True
            for k, v in filter_dict.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                results.append(dict(doc))
        
        class AsyncCursor:
            def __init__(self, items):
                self.items = items
            def sort(self, key, direction=-1):
                reverse = True if direction < 0 else False
                self.items = sorted(self.items, key=lambda x: x.get(key, ""), reverse=reverse)
                return self
            def limit(self, n):
                self.items = self.items[:n]
                return self
            async def to_list(self, length=100):
                return self.items[:length]
        
        return AsyncCursor(results)

    async def update_one(self, filter_dict: Dict[str, Any], update_dict: Dict[str, Any]):
        doc = await self.find_one(filter_dict)
        if doc:
            if "$set" in update_dict:
                for k, v in update_dict["$set"].items():
                    doc[k] = v
            return True
        return False

    async def count_documents(self, filter_dict: Optional[Dict[str, Any]] = None) -> int:
        filter_dict = filter_dict or {}
        count = 0
        for doc in self.data:
            match = True
            for k, v in filter_dict.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                count += 1
        return count

class InMemoryDatabase:
    """In-memory database fallback."""
    def __init__(self, db_name: str):
        self.db_name = db_name
        self.collections: Dict[str, InMemoryCollection] = {}

    def get_collection(self, name: str) -> InMemoryCollection:
        if name not in self.collections:
            self.collections[name] = InMemoryCollection(name)
        return self.collections[name]

    def __getitem__(self, name: str) -> InMemoryCollection:
        return self.get_collection(name)

# Database singleton manager
class DatabaseManager:
    client: Any = None
    db: Any = None
    is_memory_fallback: bool = False

db_manager = DatabaseManager()

async def connect_to_mongo(mongodb_url: str, db_name: str):
    """Attempt MongoDB connection via Motor; fallback to In-Memory if unavailable."""
    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        client = AsyncIOMotorClient(mongodb_url, serverSelectionTimeoutMS=2000)
        # Verify ping
        await client.admin.command('ping')
        db_manager.client = client
        db_manager.db = client[db_name]
        db_manager.is_memory_fallback = False
        logger.info(f"Connected to MongoDB instance at {mongodb_url} (Database: {db_name})")
    except Exception as e:
        logger.warning(f"Could not connect to MongoDB server: {e}. Utilizing in-memory MongoDB fallback engine.")
        db_manager.db = InMemoryDatabase(db_name)
        db_manager.is_memory_fallback = True

async def close_mongo_connection():
    if db_manager.client and not db_manager.is_memory_fallback:
        db_manager.client.close()
        logger.info("MongoDB connection closed.")

def get_db():
    if db_manager.db is None:
        db_manager.db = InMemoryDatabase("sehat360_db")
        db_manager.is_memory_fallback = True
    return db_manager.db
