"""Membuat tabel matkul

Revision ID: 479b57a178db
Revises: 
Create Date: 2026-12-18 10:17:19.712762

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '479b57a178db'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "matkul",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("kode", sa.String(12), nullable=False),
        sa.Column("nama", sa.Text(), nullable=False),
        sa.Column("sks", sa.Integer(), nullable=False),
        sa.UniqueConstraint("kode"),
        sa.CheckConstraint("sks BETWEEN 1 AND 6")
    )


def downgrade() -> None:
    op.drop_table("matkul")
