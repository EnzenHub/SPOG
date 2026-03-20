from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.config import settings
from app.models.directorate import Directorate
from app.models.department import Department
from app.models.application import Application
from app.models.incident import Incident
from app.models.business_process import BusinessProcess
from app.models.alert import Alert
from app.models.rag_rule import RAGRule, seed_rag_rules
from app.models.process_metrics import ProcessMetrics


async def init_db():
    client = AsyncIOMotorClient(settings.mongodb_url)
    database = client[settings.database_name]

    await init_beanie(
        database=database,
        document_models=[
            Directorate,
            Department,
            Application,
            Incident,
            BusinessProcess,
            Alert,
            RAGRule,
            ProcessMetrics,
        ]
    )

    # Seed RAG rules on first startup (no-op if rules already exist)
    await seed_rag_rules()
