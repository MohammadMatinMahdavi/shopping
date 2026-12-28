"""Add media assets table (DB-backed images) and refresh support phone

Revision ID: c4a1e9d7b2f0
Revises: b7f3a9c2d1e4
Create Date: 2026-12-28 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'c4a1e9d7b2f0'
down_revision = 'b7f3a9c2d1e4'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'media_assets',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('key', sa.String(length=200), nullable=False),
        sa.Column('filename', sa.String(length=200), nullable=True),
        sa.Column('mime_type', sa.String(length=100), nullable=False),
        sa.Column('data', sa.LargeBinary(), nullable=False),
        sa.Column('size_bytes', sa.Integer(), server_default='0', nullable=False),
        sa.Column('sha256', sa.String(length=64), server_default='', nullable=False),
        sa.Column('alt_text', sa.String(length=300), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(
        'ix_media_assets_key', 'media_assets', ['key'], unique=True
    )
    op.execute(
        "UPDATE store_settings SET support_phone = '09124521230' "
        "WHERE support_phone = '021-91001234' OR support_phone IS NULL OR support_phone = ''"
    )


def downgrade():
    op.drop_index('ix_media_assets_key', table_name='media_assets')
    op.drop_table('media_assets')
