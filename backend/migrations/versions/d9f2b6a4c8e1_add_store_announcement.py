"""Add storefront announcement fields to store settings

Revision ID: d9f2b6a4c8e1
Revises: c4a1e9d7b2f0
Create Date: 2026-12-28 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'd9f2b6a4c8e1'
down_revision = 'c4a1e9d7b2f0'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('store_settings', schema=None) as batch_op:
        batch_op.add_column(
            sa.Column('announcement_text', sa.String(length=280), nullable=True)
        )
        batch_op.add_column(
            sa.Column(
                'announcement_enabled',
                sa.Boolean(),
                nullable=False,
                server_default=sa.text('0'),
            )
        )


def downgrade():
    with op.batch_alter_table('store_settings', schema=None) as batch_op:
        batch_op.drop_column('announcement_enabled')
        batch_op.drop_column('announcement_text')
