from sqlalchemy import text
from app.database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))

        print("\nDATABASE CONNECTED SUCCESSFULLY!")

        print(result.fetchone()[0])

except Exception as e:
    print("\nDATABASE CONNECTION FAILED!")
    print(e)