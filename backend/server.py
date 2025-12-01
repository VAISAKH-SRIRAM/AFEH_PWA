from fastapi import FastAPI, APIRouter, HTTPException, Body
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password: str
    role: str = "admin"

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    user: Optional[Dict[str, str]] = None
    message: Optional[str] = None

class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    booking_type: str  # Old or New
    mr_number: Optional[str] = None
    patient_name: str
    mobile: str
    reference: str
    appointment_date: str
    token_number: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    synced: bool = False

class PatientRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    
    # Demographics
    mr_number: Optional[str] = None
    booking_type: str  # Old or New
    patient_name: str
    gender: Optional[str] = None
    age: Optional[int] = None
    dob: Optional[str] = None
    mobile: str
    alternate_contact: Optional[str] = None
    address: Optional[Dict[str, str]] = None
    email: Optional[str] = None
    
    # Appointment Details
    appointment_date: str
    appointment_time: Optional[str] = None
    department: Optional[str] = None
    consulting_doctor: Optional[str] = None
    reference: str
    visit_type: Optional[str] = None
    company_insurance: Optional[Dict[str, str]] = None
    
    # Clinical Details
    chief_complaints: Optional[str] = None
    present_illness_history: Optional[str] = None
    past_medical_history: Optional[str] = None
    past_ocular_history: Optional[str] = None
    surgical_history: Optional[str] = None
    drug_history: Optional[str] = None
    allergy_history: Optional[str] = None
    
    # Nurse Assessment
    vitals: Optional[Dict[str, Any]] = None
    height: Optional[float] = None
    weight: Optional[float] = None
    bmi: Optional[float] = None
    nursing_notes: Optional[str] = None
    triage_level: Optional[str] = None
    
    # Refraction
    auto_refraction: Optional[Dict[str, Any]] = None
    subjective_refraction: Optional[Dict[str, Any]] = None
    visual_acuity: Optional[Dict[str, Any]] = None
    prescription: Optional[Dict[str, Any]] = None
    
    # Ophthalmic Examination
    external_exam: Optional[str] = None
    anterior_segment: Optional[str] = None
    iop: Optional[Dict[str, Any]] = None
    pupillary_reactions: Optional[str] = None
    fundus_exam: Optional[str] = None
    slit_lamp: Optional[str] = None
    imaging_reports: Optional[str] = None
    diagnosis: Optional[Dict[str, Any]] = None
    
    # Investigations & Treatment
    investigations: Optional[List[Dict[str, Any]]] = None
    medications: Optional[List[Dict[str, Any]]] = None
    procedures: Optional[List[Dict[str, Any]]] = None
    advice: Optional[str] = None
    follow_up_date: Optional[str] = None
    
    # Administrative
    consent_status: Optional[str] = None
    attending_nurse: Optional[str] = None
    attending_doctor: Optional[str] = None
    status: str = "Open"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    synced: bool = False

class SyncRequest(BaseModel):
    bookings: Optional[List[Booking]] = None
    patients: Optional[List[PatientRecord]] = None

# ============ ROUTES ============

@api_router.get("/")
async def root():
    return {"message": "Ahalia Eye Hospital API"}

# Auth
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    # Mock authentication - in production, use proper password hashing
    if request.username == "admin" and request.password == "admin123":
        return LoginResponse(
            success=True,
            user={"id": "1", "username": "admin", "role": "admin"},
            message="Login successful"
        )
    return LoginResponse(success=False, message="Invalid credentials")

# Bookings
@api_router.get("/appointments", response_model=List[Booking])
async def get_bookings():
    bookings = await db.bookings.find({}, {"_id": 0}).to_list(1000)
    return bookings

@api_router.post("/appointments", response_model=Booking)
async def create_booking(booking: Booking):
    doc = booking.model_dump()
    await db.bookings.insert_one(doc)
    return booking

@api_router.put("/appointments/{booking_id}", response_model=Booking)
async def update_booking(booking_id: str, booking: Booking):
    doc = booking.model_dump()
    doc['updated_at'] = datetime.now(timezone.utc).isoformat()
    await db.bookings.update_one({"id": booking_id}, {"$set": doc}, upsert=True)
    return booking

# Patients (Full Clinical Records)
@api_router.get("/patients", response_model=List[PatientRecord])
async def get_patients():
    patients = await db.patients.find({}, {"_id": 0}).to_list(1000)
    return patients

@api_router.get("/patients/{patient_id}", response_model=PatientRecord)
async def get_patient(patient_id: str):
    patient = await db.patients.find_one({"id": patient_id}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@api_router.post("/patients", response_model=PatientRecord)
async def create_patient(patient: PatientRecord):
    doc = patient.model_dump()
    await db.patients.insert_one(doc)
    return patient

@api_router.put("/patients/{patient_id}", response_model=PatientRecord)
async def update_patient(patient_id: str, patient: PatientRecord):
    doc = patient.model_dump()
    doc['updated_at'] = datetime.now(timezone.utc).isoformat()
    await db.patients.update_one({"id": patient_id}, {"$set": doc}, upsert=True)
    return patient

@api_router.delete("/patients/{patient_id}")
async def delete_patient(patient_id: str):
    result = await db.patients.delete_one({"id": patient_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient deleted successfully"}

# Batch Sync
@api_router.post("/sync")
async def sync_data(sync_request: SyncRequest):
    results = {"bookings": 0, "patients": 0}
    
    if sync_request.bookings:
        for booking in sync_request.bookings:
            doc = booking.model_dump()
            await db.bookings.update_one({"id": booking.id}, {"$set": doc}, upsert=True)
            results["bookings"] += 1
    
    if sync_request.patients:
        for patient in sync_request.patients:
            doc = patient.model_dump()
            doc['updated_at'] = datetime.now(timezone.utc).isoformat()
            await db.patients.update_one({"id": patient.id}, {"$set": doc}, upsert=True)
            results["patients"] += 1
    
    return {"success": True, "synced": results}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()