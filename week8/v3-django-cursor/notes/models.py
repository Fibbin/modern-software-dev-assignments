from django.db import models
from django.db.models.functions import Length, Trim
from django.db.models.lookups import GreaterThan


class Note(models.Model):
    title = models.CharField(max_length=200)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(
                condition=GreaterThan(Length(Trim("title")), 0),
                name="note_title_not_blank",
            ),
            models.CheckConstraint(
                condition=GreaterThan(Length(Trim("content")), 0),
                name="note_content_not_blank",
            ),
        ]

    def __str__(self):
        return self.title
