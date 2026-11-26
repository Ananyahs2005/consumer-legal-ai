"""
Database seed script.

Run with:
    python -m app.db.seed

Idempotent: if the seed admin account already exists, the script exits
without creating duplicates.
"""

import asyncio
from datetime import datetime, timedelta, timezone

from app.auth.security import hash_password
from app.db.session import AsyncSessionLocal, init_db
from app.models.user import UserRole
from app.repositories import (
    authority_recommendation_repository,
    complaint_history_repository,
    complaint_repository,
    generated_letter_repository,
    user_repository,
)

SEED_ADMIN_EMAIL = "admin@consumerlegalai.com"
SEED_CONSUMER_EMAIL = "consumer@example.com"

SAMPLE_COMPLAINTS = [
    {
        "complaint_text": (
            "I ordered a smartphone from an online electronics store, but received a "
            "damaged unit with a cracked screen. The seller has refused to issue a "
            "refund despite the product being defective on arrival."
        ),
        "category": "Defective Product",
        "company_name": "TechMart Online",
        "product_or_service": "Smartphone",
        "complaint_date": datetime.now(timezone.utc) - timedelta(days=20),
    },
    {
        "complaint_text": (
            "I paid for a one-year broadband subscription, but the service has been "
            "down for over two weeks with no resolution from customer support despite "
            "multiple complaints raised through their helpline."
        ),
        "category": "Service Deficiency",
        "company_name": "FastNet Broadband",
        "product_or_service": "Broadband Internet Service",
        "complaint_date": datetime.now(timezone.utc) - timedelta(days=15),
    },
    {
        "complaint_text": (
            "I returned a pair of shoes that didn't fit within the stated return "
            "window, but the company has not processed my refund even after three "
            "weeks and stopped responding to my emails."
        ),
        "category": "Refund Issue",
        "company_name": "StyleHub Fashion",
        "product_or_service": "Footwear",
        "complaint_date": datetime.now(timezone.utc) - timedelta(days=10),
    },
    {
        "complaint_text": (
            "My food delivery order arrived over two hours late and the food was "
            "cold and inedible. The delivery app only offered a partial credit "
            "instead of a full refund for the spoiled order."
        ),
        "category": "Delivery Issue",
        "company_name": "QuickBite Delivery",
        "product_or_service": "Food Delivery Service",
        "complaint_date": datetime.now(timezone.utc) - timedelta(days=7),
    },
    {
        "complaint_text": (
            "I purchased a washing machine that stopped working within a month. "
            "The company is refusing a replacement and insists on repeated repair "
            "visits instead, despite the product still being under warranty."
        ),
        "category": "Replacement Issue",
        "company_name": "HomeAppliances Direct",
        "product_or_service": "Washing Machine",
        "complaint_date": datetime.now(timezone.utc) - timedelta(days=3),
    },
]

SAMPLE_LETTERS = [
    {
        "subject": "Formal Complaint Regarding Defective Smartphone and Refund Refusal",
        "letter_content": (
            "To the Customer Grievance Department,\n\n"
            "I am writing to formally complain about a defective smartphone I "
            "purchased from TechMart Online, which arrived with a cracked screen. "
            "Despite multiple requests, a refund has been refused. Under consumer "
            "protection law, I am entitled to a refund or replacement for goods "
            "that are defective on delivery. I request that this matter be "
            "resolved within 15 days, failing which I will escalate this complaint "
            "to the appropriate consumer forum.\n\nRegards,\nAsha Rao"
        ),
    },
    {
        "subject": "Formal Complaint Regarding Prolonged Broadband Service Outage",
        "letter_content": (
            "To the Customer Grievance Department,\n\n"
            "I am writing to formally complain about an ongoing broadband service "
            "outage lasting over two weeks despite an active paid subscription. "
            "I request an immediate restoration of service along with a pro-rated "
            "refund for the downtime experienced. I expect a resolution within "
            "7 working days, failing which I will pursue this matter through the "
            "Telecom Ombudsman.\n\nRegards,\nAsha Rao"
        ),
    },
]

SAMPLE_AUTHORITY_RECOMMENDATIONS = [
    {
        "authority_name": "National Consumer Helpline",
        "authority_type": "Government Helpline",
        "reason": (
            "Suitable first point of escalation for unresolved e-commerce "
            "refund disputes before pursuing formal consumer commission proceedings."
        ),
    },
    {
        "authority_name": "District Consumer Disputes Redressal Commission",
        "authority_type": "Consumer Commission",
        "reason": (
            "Appropriate forum for formally filing a complaint regarding "
            "deficiency in service when direct resolution with the service "
            "provider has failed."
        ),
    },
]


async def seed() -> None:
    """Populates the database with sample data if it hasn't been seeded already."""
    await init_db()

    async with AsyncSessionLocal() as db:
        existing_admin = await user_repository.get_by_email(db, SEED_ADMIN_EMAIL)
        if existing_admin is not None:
            print("Seed data already present (admin account exists) — skipping.")
            return

        admin = await user_repository.create(
            db,
            email=SEED_ADMIN_EMAIL,
            full_name="Platform Admin",
            hashed_password=hash_password("AdminPass123"),
        )
        admin.role = UserRole.ADMIN
        db.add(admin)
        await db.commit()
        await db.refresh(admin)

        consumer = await user_repository.create(
            db,
            email=SEED_CONSUMER_EMAIL,
            full_name="Asha Rao",
            hashed_password=hash_password("ConsumerPass123"),
        )

        created_complaints = []
        for complaint_data in SAMPLE_COMPLAINTS:
            complaint = await complaint_repository.create(
                db, user_id=consumer.id, **complaint_data
            )
            await complaint_history_repository.create(
                db,
                complaint_id=complaint.id,
                previous_status=None,
                current_status=complaint.status,
                updated_by=consumer.id,
            )
            created_complaints.append(complaint)

        for letter_data, complaint in zip(SAMPLE_LETTERS, created_complaints[:2]):
            await generated_letter_repository.create(
                db, complaint_id=complaint.id, **letter_data
            )

        target_complaints = [created_complaints[0], created_complaints[2]]
        for recommendation_data, complaint in zip(SAMPLE_AUTHORITY_RECOMMENDATIONS, target_complaints):
            await authority_recommendation_repository.create(
                db, complaint_id=complaint.id, **recommendation_data
            )

        print("Seed data created successfully:")
        print(f"  Admin login:    {SEED_ADMIN_EMAIL} / AdminPass123")
        print(f"  Consumer login: {SEED_CONSUMER_EMAIL} / ConsumerPass123")
        print(f"  Complaints created: {len(created_complaints)}")
        print(f"  Generated letters:  {len(SAMPLE_LETTERS)}")
        print(f"  Authority recommendations: {len(SAMPLE_AUTHORITY_RECOMMENDATIONS)}")


if __name__ == "__main__":
    asyncio.run(seed())
