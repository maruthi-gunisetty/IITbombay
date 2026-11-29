import json
import sqlite3
import os
from backend.app.database.repo import repo
from backend.app.services.transparency_service import transparency_service

def seed_transparency():
    print("Seeding VESTORA Property Transparency Intelligence records...")
    
    # 1. Ensure Independent House (AP) exists
    conn = sqlite3.connect("backend/app/propwise.db")
    c = conn.cursor()
    c.execute("SELECT id FROM properties WHERE name LIKE '%Srinivasa Nilayam%'")
    row = c.fetchone()
    if not row:
        print("Adding sample Independent House in Andhra Pradesh...")
        c.execute("""
            INSERT INTO properties (
                owner_id, name, property_type, state, district, city, locality, postal_code,
                full_address, land_area_sqft, built_up_area_sqft, bedrooms, bathrooms, floors,
                property_age_years, construction_quality, property_condition, parking_spaces,
                amenities, latitude, longitude, status, estimated_value, image_url, created_at, updated_at
            ) VALUES (
                1, 'Sri Srinivasa Nilayam Independent House', 'Independent House', 'Andhra Pradesh', 'Visakhapatnam',
                'Visakhapatnam', 'MVP Colony Sector 4', '530017',
                'Plot 42, Sector 4, MVP Colony, Visakhapatnam, Andhra Pradesh', 2400.0, 2250.0, 4, 3, 2,
                3, 'Premium', 'Excellent', 2,
                '["Borewell with RO", "Solar Water Heating", "Vastu Compliant", "Perimeter Security"]',
                17.7410, 83.3340, 'Active', 18500000.0,
                'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
                datetime('now'), datetime('now')
            )
        """)
        conn.commit()

    # 2. Ensure Residential Plot (AP) exists
    c.execute("SELECT id FROM properties WHERE name LIKE '%Amaravati Capital Palms%'")
    row = c.fetchone()
    if not row:
        print("Adding sample Residential Plot in Andhra Pradesh...")
        c.execute("""
            INSERT INTO properties (
                owner_id, name, property_type, state, district, city, locality, postal_code,
                full_address, land_area_sqft, built_up_area_sqft, bedrooms, bathrooms, floors,
                property_age_years, construction_quality, property_condition, parking_spaces,
                amenities, latitude, longitude, status, estimated_value, image_url, created_at, updated_at
            ) VALUES (
                1, 'Amaravati Capital Palms Residential Plot #42', 'Residential Plot', 'Andhra Pradesh', 'Guntur',
                'Amaravati', 'Velagapudi Sector 1', '522503',
                'Plot No. 42, Capital Palms Layout, Velagapudi, Amaravati Capital Region, Andhra Pradesh', 2400.0, 0.0, 0, 0, 0,
                0, 'A Grade', 'Excellent', 0,
                '["40-ft Wide Bitumen Road", "Underground Electricity & Drainage", "AP CRDA Sanctioned", "Clear Boundary Demarcation"]',
                16.5130, 80.5160, 'Active', 6800000.0,
                'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
                datetime('now'), datetime('now')
            )
        """)
        conn.commit()
    conn.close()

    # 3. Populate / Refresh Transparency for all properties in database
    properties = repo.list_properties()
    print(f"Total properties in catalog: {len(properties)}")
    for p in properties:
        pid = p["id"]
        t = transparency_service.get_or_generate_transparency(pid)
        print(f"  [ID {pid}] {p['name']} ({t.get('property_classification')}) -> UDS: {t.get('uds_details', {}).get('uds_sqft')} sqft | RERA: {t.get('rera_details', {}).get('registration_status')} | Mortgage: {t.get('mortgage_details', {}).get('mortgage_status')} | Risk: {t.get('risk_report', {}).get('overall_risk_classification')}")

    print("Successfully seeded VESTORA Transparency dossiers!")

if __name__ == "__main__":
    seed_transparency()
