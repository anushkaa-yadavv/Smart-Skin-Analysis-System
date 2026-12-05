from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from app.routers.home_remedies import router as home_remedies_router
from app.routers.users import router as users_router
from app.routers.auth import router as auth_router
from app.routers.profile import router as profile_router
from app.routers.lifestyle_records import router as lifestyle_records_router
from app.routers.wellness_plans import router as wellness_plans_router
from app.routers.routine_adherence import router as routine_adherence_router
from app.routers.progress_records import router as progress_records_router
from app.routers.skin_analyses import router as skin_analyses_router
from app.routers.plan_steps import router as plan_steps_router
    
app = FastAPI(
    title="Smart Skin Analysis System API",
    description="Backend API for the Smart Skin Analysis System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(users_router)
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(lifestyle_records_router)
app.include_router(wellness_plans_router)
app.include_router(routine_adherence_router)
app.include_router(progress_records_router)
app.include_router(skin_analyses_router)
app.include_router(plan_steps_router)
app.include_router(home_remedies_router)
@app.get("/")
def root():
    return {
        "message": "Smart Skin Analysis System API is running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }