"""user uuid id and unique username

Revision ID: c7d4a91e5b02
Revises: 84e389a59df3
Create Date: 2026-12-28 12:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = "c7d4a91e5b02"
down_revision = "84e389a59df3"
branch_labels = None
depends_on = None

# Deterministic int -> uuid mapping: zero-padded decimal id in the last group.
_UUID_FROM_INT = "('00000000-0000-0000-0000-' || lpad({col}::text, 12, '0'))::uuid"
# Inverse: the last 12 chars are a zero-padded decimal number.
_INT_FROM_UUID = "substring({col}::text from 25 for 12)::int"


def upgrade() -> None:
    op.drop_constraint("orders_user_id_fkey", table_name="orders", type_="foreignkey")
    op.drop_constraint("refresh_tokens_user_id_fkey", table_name="refresh_tokens", type_="foreignkey")

    # Sequence default cannot be cast to uuid; ids are generated in Python now.
    op.execute("ALTER TABLE users ALTER COLUMN id DROP DEFAULT")
    op.alter_column(
        "users",
        "id",
        nullable=False,
        existing_type=sa.Integer(),
        type_=sa.Uuid(),
        postgresql_using=_UUID_FROM_INT.format(col="id"),
    )
    op.alter_column(
        "orders",
        "user_id",
        nullable=False,
        existing_type=sa.Integer(),
        type_=sa.Uuid(),
        postgresql_using=_UUID_FROM_INT.format(col="user_id"),
    )
    op.alter_column(
        "refresh_tokens",
        "user_id",
        nullable=False,
        existing_type=sa.Integer(),
        type_=sa.Uuid(),
        postgresql_using=_UUID_FROM_INT.format(col="user_id"),
    )

    op.create_foreign_key("orders_user_id_fkey", "orders", "users", ["user_id"], ["id"])
    op.create_foreign_key("refresh_tokens_user_id_fkey", "refresh_tokens", "users", ["user_id"], ["id"])

    op.add_column("users", sa.Column("username", sa.String(length=32), nullable=True))
    op.execute(r"UPDATE users SET username = split_part(email, '@', 1)")
    op.alter_column("users", "username", existing_type=sa.String(length=32), nullable=False)
    op.create_index(op.f("ix_users_username_key"), "users", ["username"], unique=True)


def downgrade() -> None:
    op.drop_index(op.f("ix_users_username_key"), table_name="users")
    op.drop_column("users", "username")

    op.drop_constraint("orders_user_id_fkey", table_name="orders", type_="foreignkey")
    op.drop_constraint("refresh_tokens_user_id_fkey", table_name="refresh_tokens", type_="foreignkey")

    # Only rows created before this migration round-trip; app-generated random
    # UUIDs cannot be converted back to int.
    op.alter_column(
        "users",
        "id",
        nullable=False,
        existing_type=sa.Uuid(),
        type_=sa.Integer(),
        postgresql_using=_INT_FROM_UUID.format(col="id"),
    )
    op.alter_column(
        "orders",
        "user_id",
        nullable=False,
        existing_type=sa.Uuid(),
        type_=sa.Integer(),
        postgresql_using=_INT_FROM_UUID.format(col="user_id"),
    )
    op.alter_column(
        "refresh_tokens",
        "user_id",
        nullable=False,
        existing_type=sa.Uuid(),
        type_=sa.Integer(),
        postgresql_using=_INT_FROM_UUID.format(col="user_id"),
    )

    op.execute("ALTER TABLE users ALTER COLUMN id SET DEFAULT nextval('users_id_seq'::regclass)")
    op.create_foreign_key("orders_user_id_fkey", "orders", "users", ["user_id"], ["id"])
    op.create_foreign_key("refresh_tokens_user_id_fkey", "refresh_tokens", "users", ["user_id"], ["id"])
