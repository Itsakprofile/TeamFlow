from database import SessionLocal
from models.user import User
from utils.security import hash_password

db = SessionLocal()

try:
    admin = User(
        name="TeamFlow Admin",
        email="admin@teamflow.com",
        hashed_password=hash_password("Admin@12345"),
        role="admin",
        is_active=True
    )

    db.add(admin)
    db.commit()

    print("Admin account created successfully!")

except Exception as e:
    db.rollback()
    print("Error:", e)

finally:
    db.close()