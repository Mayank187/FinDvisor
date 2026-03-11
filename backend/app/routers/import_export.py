from __future__ import annotations

import csv
import io
import logging
from datetime import date

from fastapi import APIRouter, Depends, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.transaction import Transaction

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/data", tags=["import/export"])


@router.post("/import/csv")
async def import_csv(file: UploadFile, db: AsyncSession = Depends(get_db)):
    content = await file.read()
    text = content.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))

    imported = 0
    errors = []
    for i, row in enumerate(reader, 1):
        try:
            txn = Transaction(
                date=date.fromisoformat(row.get("date", "").strip()),
                amount=float(row.get("amount", 0)),
                type=row.get("type", "expense").strip().lower(),
                description=row.get("description", "").strip() or None,
                merchant=row.get("merchant", "").strip() or None,
                payment_method=row.get("payment_method", "").strip() or None,
                account_id=int(row.get("account_id", 1)),
                notes=row.get("notes", "").strip() or None,
            )
            db.add(txn)
            imported += 1
        except Exception as e:
            errors.append({"row": i, "error": str(e)})

    await db.commit()
    logger.info("CSV import: %d imported, %d errors", imported, len(errors))
    return {"imported": imported, "errors": errors}


@router.get("/export/transactions")
async def export_transactions(
    format: str = "csv",
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Transaction).order_by(Transaction.date.desc()))
    transactions = result.scalars().all()

    if format == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["date", "amount", "type", "description", "merchant", "payment_method", "category_id", "account_id", "notes"])
        for txn in transactions:
            writer.writerow([
                txn.date.isoformat(),
                txn.amount,
                txn.type,
                txn.description or "",
                txn.merchant or "",
                txn.payment_method or "",
                txn.category_id or "",
                txn.account_id,
                txn.notes or "",
            ])
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=transactions.csv"},
        )
    else:
        import json
        data = [
            {
                "date": txn.date.isoformat(),
                "amount": txn.amount,
                "type": txn.type,
                "description": txn.description,
                "merchant": txn.merchant,
                "payment_method": txn.payment_method,
                "category_id": txn.category_id,
                "account_id": txn.account_id,
                "notes": txn.notes,
            }
            for txn in transactions
        ]
        return StreamingResponse(
            iter([json.dumps(data, indent=2)]),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=transactions.json"},
        )
