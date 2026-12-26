from datetime import datetime, timezone

from sqlalchemy import JSON, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Author(Base):
    __tablename__ = "authors"

    id: Mapped[int] = mapped_column(primary_key=True)
    scholar_id: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(Text)
    affiliation: Mapped[str | None] = mapped_column(Text)
    email_domain: Mapped[str | None] = mapped_column(Text)
    photo_url: Mapped[str | None] = mapped_column(Text)
    interests: Mapped[list[str]] = mapped_column(JSON, default=list)
    citations: Mapped[int | None]
    citations_recent: Mapped[int | None]
    h_index: Mapped[int | None]
    h_index_recent: Mapped[int | None]
    i10_index: Mapped[int | None]
    i10_index_recent: Mapped[int | None]
    citations_per_year: Mapped[dict[str, int]] = mapped_column(JSON, default=dict)
    source: Mapped[str] = mapped_column(String(16))
    truncated: Mapped[bool] = mapped_column(default=False)
    imported_at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(timezone.utc))

    publications: Mapped[list["Publication"]] = relationship(
        back_populates="author", cascade="all, delete-orphan", order_by="Publication.id"
    )


class Publication(Base):
    __tablename__ = "publications"

    id: Mapped[int] = mapped_column(primary_key=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("authors.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(Text)
    authors: Mapped[str] = mapped_column(Text, default="")
    venue: Mapped[str] = mapped_column(Text, default="")
    year: Mapped[int | None]
    citations: Mapped[int] = mapped_column(default=0)
    url: Mapped[str | None] = mapped_column(Text)

    author: Mapped[Author] = relationship(back_populates="publications")
