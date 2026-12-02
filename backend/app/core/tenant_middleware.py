from fastapi import Request, HTTPException, Depends
from typing import Optional, Dict, Any
from app.core.security import decode_access_token

async def get_tenant_from_request(request: Request) -> Optional[str]:
    """Extracts hospital_id from Authorization header JWT token or X-Hospital-ID header."""
    # 1. Check custom header first
    header_tenant = request.headers.get("X-Hospital-ID")
    if header_tenant:
        return header_tenant

    # 2. Check JWT Authorization bearer token
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        payload = decode_access_token(token)
        if payload and "hospital_id" in payload:
            return payload["hospital_id"]

    # Default fallback hospital ID for demo network
    return "hosp-001"

def scope_query_for_tenant(query: Dict[str, Any], tenant_id: str, is_super_admin: bool = False) -> Dict[str, Any]:
    """Scopes a MongoDB query dictionary with hospital_id filter unless caller is Super Admin."""
    if is_super_admin:
        return query
    
    scoped_query = dict(query)
    scoped_query["hospital_id"] = tenant_id
    return scoped_query
