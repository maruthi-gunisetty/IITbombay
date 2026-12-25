import os
import uuid
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from typing import Optional, Dict, Any
from pydantic import BaseModel
from backend.app.schemas.schemas import PropertyCreate
from backend.app.api.deps import get_current_user, get_current_user_optional, record_audit
from backend.app.services.valuation_service import valuation_service
from backend.app.services.fraud_service import fraud_service
from backend.app.database.repo import repo

router = APIRouter(prefix="/properties", tags=["Properties"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
PUBLIC_UPLOAD_DIR = os.path.join(BASE_DIR, "frontend", "public", "property-photos", "uploads")
DIST_UPLOAD_DIR = os.path.join(BASE_DIR, "frontend", "dist", "property-photos", "uploads")


class PropertyInquiry(BaseModel):
    property_id: Optional[int] = None
    property_name: Optional[str] = None
    full_name: str
    email: str
    phone: Optional[str] = None
    preferred_date: Optional[str] = None
    offer_amount: Optional[float] = None
    message: Optional[str] = None
    inquiry_type: Optional[str] = "Tour Booking"


class LeadUpdate(BaseModel):
    status: Optional[str] = None
    officer_notes: Optional[str] = None
    preferred_date: Optional[str] = None


@router.get("")
def list_properties(
    city: Optional[str] = None,
    state: Optional[str] = None,
    property_type: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    owner_id = None
    if current_user and current_user.get("account_type") == "Customer" and status == "my_properties":
        owner_id = current_user["id"]
    props = repo.list_properties(
        owner_id=owner_id, city=city, state=state,
        property_type=property_type, status=status if status != "my_properties" else None,
        search=search, min_price=min_price, max_price=max_price
    )
    return props


@router.get("/shortlist")
def get_shortlist(current_user: Dict[str, Any] = Depends(get_current_user)):
    ids = repo.list_shortlist_ids(current_user["id"])
    return {"property_ids": ids}


@router.post("/shortlist/{property_id}")
def add_shortlist(property_id: int, current_user: Dict[str, Any] = Depends(get_current_user)):
    prop = repo.get_property(property_id)
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    ids = repo.add_to_shortlist(current_user["id"], property_id)
    return {"property_ids": ids, "saved": True}


@router.delete("/shortlist/{property_id}")
def remove_shortlist(property_id: int, current_user: Dict[str, Any] = Depends(get_current_user)):
    ids = repo.remove_from_shortlist(current_user["id"], property_id)
    return {"property_ids": ids, "saved": False}


@router.get("/leads")
def list_leads(
    status: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    return repo.list_property_leads(
        user_id=current_user["id"],
        account_type=current_user.get("account_type"),
        status=status
    )


@router.patch("/leads/{lead_id}")
def update_lead(
    lead_id: int,
    payload: LeadUpdate,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    lead = repo.get_property_lead(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    if current_user.get("account_type") == "Customer" and lead.get("owner_id") != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only property owners or advisory officers can update lead status")

    valid_statuses = {"New", "Scheduled", "Visited", "Negotiating", "Closed"}
    if payload.status and payload.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {sorted(valid_statuses)}")

    updated = repo.update_property_lead(
        lead_id=lead_id,
        status=payload.status,
        officer_notes=payload.officer_notes,
        preferred_date=payload.preferred_date
    )
    record_audit(current_user, "LEAD_UPDATED", "PropertyLead", str(lead_id), f"Status -> {updated.get('status')}")
    return updated


@router.post("/upload-photo")
async def upload_property_photo(
    file: UploadFile = File(...),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, and WEBP property photos are supported.")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Photo must be smaller than 8 MB.")

    os.makedirs(PUBLIC_UPLOAD_DIR, exist_ok=True)
    os.makedirs(DIST_UPLOAD_DIR, exist_ok=True)

    filename = f"owner_{current_user['id']}_{uuid.uuid4().hex[:10]}{ext}"
    pub_path = os.path.join(PUBLIC_UPLOAD_DIR, filename)
    dist_path = os.path.join(DIST_UPLOAD_DIR, filename)

    with open(pub_path, "wb") as f:
        f.write(content)
    shutil.copyfile(pub_path, dist_path)

    return {
        "image_url": f"/property-photos/uploads/{filename}",
        "file_name": filename,
        "size_kb": round(len(content) / 1024.0, 1)
    }


@router.post("/inquire")
def submit_property_inquiry(
    inquiry: PropertyInquiry,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    prop = repo.get_property(inquiry.property_id) if inquiry.property_id else None
    owner_id = prop.get("owner_id") if prop else None
    resolved_name = inquiry.property_name or (prop.get("name") if prop else "Gruha Anwesh Portfolio")
    conf_code = f"GA-{inquiry.property_id or 'GEN'}-{uuid.uuid4().hex[:6].upper()}"

    lead = repo.create_property_lead({
        "confirmation_code": conf_code,
        "property_id": inquiry.property_id,
        "property_name": resolved_name,
        "owner_id": owner_id,
        "buyer_user_id": current_user["id"] if current_user else None,
        "full_name": inquiry.full_name,
        "email": inquiry.email,
        "phone": inquiry.phone,
        "inquiry_type": inquiry.inquiry_type or "Tour Booking",
        "preferred_date": inquiry.preferred_date,
        "offer_amount": inquiry.offer_amount,
        "message": inquiry.message,
        "status": "New"
    })

    # Notify property owner (if distinct) and enterprise admin/advisory desk
    admin_users = repo.list_users(role="Admin")
    notify_targets = set()
    if owner_id:
        notify_targets.add(owner_id)
    if admin_users:
        notify_targets.add(admin_users[0]["id"])
    elif not notify_targets:
        notify_targets.add(1)

    offer_note = f" Offer: INR {inquiry.offer_amount:,.0f}." if inquiry.offer_amount else ""
    for uid in notify_targets:
        repo.create_notification(
            user_id=uid,
            category="Inquiry",
            title=f"New {inquiry.inquiry_type}: {resolved_name}",
            message=f"{inquiry.full_name} ({inquiry.email}, {inquiry.phone or 'No phone'}) submitted a {inquiry.inquiry_type}. Date: {inquiry.preferred_date or 'Flexible'}.{offer_note} Notes: {inquiry.message or 'None'}",
            link="/dashboard/leads"
        )

    return {
        "status": "success",
        "lead_id": lead["id"],
        "message": f"Thank you, {inquiry.full_name}. Your {inquiry.inquiry_type.lower()} for {resolved_name} has been logged with reference {conf_code}. An advisor will respond shortly.",
        "confirmation_code": conf_code
    }


@router.get("/{property_id}")
def get_property(
    property_id: int,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    prop = repo.get_property(property_id)
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return prop


@router.post("")
def create_property(
    prop_in: PropertyCreate,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    val_result = valuation_service.predict_valuation(prop_in.dict())
    est_value = val_result.get("estimated_value")

    data = prop_in.dict()
    data["estimated_value"] = est_value
    created = repo.create_property(data, owner_id=current_user["id"])

    anomalies = fraud_service.scan_for_anomalies(property_data={
        **data,
        "estimated_value": est_value
    })
    for a in anomalies:
        repo.create_fraud_flag({
            "alert_code": a["alert_code"],
            "property_id": created["id"],
            "alert_type": a["alert_type"],
            "severity": a["severity"],
            "detection_method": a["detection_method"],
            "reason": a["reason"],
            "status": "Open"
        })

    repo.create_notification(
        user_id=current_user["id"],
        category="Valuation",
        title="Property Registered & Valued",
        message=f"Property '{created['name']}' valued at INR {est_value:,.2f}",
        link=f"/property/{created['id']}"
    )

    record_audit(current_user, "PROPERTY_REGISTERED", "Property", str(created["id"]), f"Created {created['name']}")
    return created


@router.delete("/{property_id}")
def delete_property(
    property_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    prop = repo.get_property(property_id)
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    if current_user.get("account_type") == "Customer" and prop.get("owner_id") != current_user["id"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    repo.delete_property(property_id)
    record_audit(current_user, "PROPERTY_DELETED", "Property", str(property_id), f"Deleted {prop.get('name')}")
    return {"message": "Property record removed successfully"}
