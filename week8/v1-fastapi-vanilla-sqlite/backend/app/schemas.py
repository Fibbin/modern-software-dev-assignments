from datetime import datetime

from pydantic import BaseModel, field_validator


def _strip_non_empty(value: str, field_name: str) -> str:
    stripped = value.strip()
    if not stripped:
        raise ValueError(f"{field_name} must not be empty or whitespace")
    return stripped


class NoteCreate(BaseModel):
    title: str
    content: str

    @field_validator("title", "content")
    @classmethod
    def _not_blank(cls, v: str, info) -> str:
        return _strip_non_empty(v, info.field_name)


class NoteRead(BaseModel):
    id: int
    title: str
    content: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class NotePatch(BaseModel):
    title: str | None = None
    content: str | None = None

    @field_validator("title", "content")
    @classmethod
    def _not_blank(cls, v: str | None, info) -> str | None:
        if v is None:
            return v
        return _strip_non_empty(v, info.field_name)


class ActionItemCreate(BaseModel):
    description: str


class ActionItemRead(BaseModel):
    id: int
    description: str
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ActionItemPatch(BaseModel):
    description: str | None = None
    completed: bool | None = None


