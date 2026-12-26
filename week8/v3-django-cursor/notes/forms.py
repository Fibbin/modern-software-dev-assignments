from django import forms

from .models import Note


class NoteForm(forms.ModelForm):
    title = forms.CharField(
        max_length=200,
        strip=True,
        error_messages={"required": "Title cannot be empty"},
    )
    content = forms.CharField(
        strip=True,
        widget=forms.TextInput(),
        error_messages={"required": "Content cannot be empty"},
    )

    class Meta:
        model = Note
        fields = ["title", "content"]
