"""drop products sku

Revision ID: 9b7e2c41d0a3
Revises: c7d4a91e5b02
Create Date: 2026-12-28 13:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = "9b7e2c41d0a3"
down_revision = "c7d4a91e5b02"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Postgres drops the dependent unique index (products_sku_key) with the column.
    op.drop_column("products", "sku")


def downgrade() -> None:
    op.add_column("products", sa.Column("sku", sa.String(length=64), nullable=True))
