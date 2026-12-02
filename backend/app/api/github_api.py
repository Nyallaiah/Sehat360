from fastapi import APIRouter
from app.services.github_service import check_github_status, export_audit_log_to_github
from app.db.mongodb import get_db

router = APIRouter(prefix="/github", tags=["GitHub Integration"])

@router.get("/status")
async def github_status():
    """Returns the GitHub API connection status and repository metadata."""
    res = await check_github_status()
    return res

@router.post("/sync-logs")
async def sync_logs():
    """Trigger GitHub audit log sync."""
    db = get_db()
    logs_cursor = db["triage_assessments"].find({}).limit(50)
    logs = await logs_cursor.to_list(length=50)
    result = await export_audit_log_to_github(logs)
    return result
