import json

from django.http import HttpResponse
from django.shortcuts import get_object_or_404, render
from django.views.decorators.http import require_GET, require_POST

from .forms import NoteForm
from .models import Note


def _attach_message(response, text, level):
    response["X-Message"] = json.dumps({"text": text, "level": level}, ensure_ascii=True)
    return response


def _invalid(prefix, form):
    parts = []
    for field in ("title", "content"):
        parts.extend(str(error) for error in form.errors.get(field, []))
    parts.extend(str(error) for error in form.non_field_errors())
    detail = "; ".join(parts) if parts else "invalid input"
    response = HttpResponse(status=422)
    return _attach_message(response, f"{prefix}: {detail}", "error")


@require_GET
def index(request):
    return render(request, "notes/page.html", {"notes": Note.objects.all()})


@require_POST
def create_note(request):
    form = NoteForm(request.POST)
    if not form.is_valid():
        return _invalid("Create failed", form)
    note = form.save()
    response = render(request, "notes/note_row.html", {"note": note})
    return _attach_message(response, "Added", "success")


@require_GET
def view_note(request, pk):
    note = get_object_or_404(Note, pk=pk)
    return render(request, "notes/note_row.html", {"note": note})


@require_GET
def edit_note(request, pk):
    note = get_object_or_404(Note, pk=pk)
    return render(request, "notes/note_edit.html", {"note": note})


@require_POST
def update_note(request, pk):
    note = get_object_or_404(Note, pk=pk)
    form = NoteForm(request.POST, instance=note)
    if not form.is_valid():
        return _invalid("Save failed", form)
    form.save()
    response = render(request, "notes/note_row.html", {"note": note})
    return _attach_message(response, "Saved", "success")


@require_POST
def delete_note(request, pk):
    note = get_object_or_404(Note, pk=pk)
    note.delete()
    return _attach_message(HttpResponse(status=200), "Deleted", "success")
