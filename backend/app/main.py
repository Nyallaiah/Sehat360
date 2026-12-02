from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.db.mongodb import connect_to_mongo, close_mongo_connection
from app.api.auth import router as auth_router
from app.api.triage import router as triage_router
from app.api.appointments import router as appointments_router
from app.api.doctor import router as doctor_router
from app.api.admin import router as admin_router
from app.api.github_api import router as github_router
from app.api.v1.hospitals import router as hospitals_router
from app.api.v1.pharmacy import router as pharmacy_router
from app.api.v1.laboratory import router as laboratory_router
from app.api.v1.billing import router as billing_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Connect to MongoDB
    await connect_to_mongo(settings.MONGODB_URL, settings.DATABASE_NAME)
    yield
    # Shutdown: Close connection
    await close_mongo_connection()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Sehat360 AI Enterprise Multi-Tenant Healthcare Platform API with MongoDB, GitHub, and Free Google Gemini AI Triage.",
    lifespan=lifespan
)

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(triage_router, prefix=settings.API_V1_STR)
app.include_router(appointments_router, prefix=settings.API_V1_STR)
app.include_router(doctor_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)
app.include_router(github_router, prefix=settings.API_V1_STR)
# Enterprise v1 Multi-Tenant Routers
app.include_router(hospitals_router, prefix="/api/v1")
app.include_router(pharmacy_router, prefix="/api/v1")
app.include_router(laboratory_router, prefix="/api/v1")
app.include_router(billing_router, prefix="/api/v1")


@app.get("/")
async def root():
    return {
        "status": "online",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": "/docs",
        "features": [
            "MongoDB Database Support",
            "JWT Authentication (Username/Gmail + Password)",
            "Role-Based Access Control (Patient, Doctor, Admin)",
            "Free Google Gemini AI Triage Engine",
            "GitHub Repository Integration"
        ]
    }
