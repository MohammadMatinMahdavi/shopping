"""Add product packaging/flavors and order item flavor

Revision ID: e4b8c2d6f9a1
Revises: d9f2b6a4c8e1
Create Date: 2026-12-31 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'e4b8c2d6f9a1'
down_revision = 'd9f2b6a4c8e1'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('product', schema=None) as batch_op:
        batch_op.add_column(sa.Column('packaging', sa.String(length=120), nullable=True))
        batch_op.add_column(sa.Column('flavors', sa.Text(), nullable=True))

    with op.batch_alter_table('order_items', schema=None) as batch_op:
        batch_op.add_column(sa.Column('flavor', sa.String(length=100), nullable=True))


def downgrade():
    with op.batch_alter_table('order_items', schema=None) as batch_op:
        batch_op.drop_column('flavor')

    with op.batch_alter_table('product', schema=None) as batch_op:
        batch_op.drop_column('flavors')
        batch_op.drop_column('packaging')
