import json
import time

from django.db import IntegrityError, transaction
from django.test import Client, TestCase

from .models import Note


class NoteConstraintTests(TestCase):
    def test_whitespace_title_rejected_by_database(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Note.objects.create(title="   ", content="ok")

    def test_whitespace_content_rejected_by_database(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Note.objects.create(title="ok", content="   ")


class NoteViewTests(TestCase):
    def test_index_renders_notes_newest_first(self):
        Note.objects.create(title="older", content="one")
        time.sleep(0.01)
        Note.objects.create(title="newer", content="two")
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        body = response.content.decode()
        self.assertLess(body.index("newer: two"), body.index("older: one"))
        self.assertNotContains(response, "No notes")

    def test_empty_index_has_no_placeholder(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'id="notes"')
        self.assertNotContains(response, "No notes")

    def test_create_strips_and_returns_row(self):
        response = self.client.post("/notes/", {"title": "  Hello ", "content": " World  "})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Hello: World")
        note = Note.objects.get()
        self.assertEqual(note.title, "Hello")
        self.assertEqual(note.content, "World")
        self.assertEqual(json.loads(response["X-Message"])["text"], "Added")

    def test_create_whitespace_is_422(self):
        response = self.client.post("/notes/", {"title": "   ", "content": "x"})
        self.assertEqual(response.status_code, 422)
        self.assertEqual(Note.objects.count(), 0)
        payload = json.loads(response["X-Message"])
        self.assertEqual(payload["level"], "error")
        self.assertIn("Create failed:", payload["text"])
        self.assertEqual(response.content, b"")

    def test_create_missing_content_is_422(self):
        response = self.client.post("/notes/", {"title": "x", "content": "  "})
        self.assertEqual(response.status_code, 422)
        self.assertIn("Content cannot be empty", response["X-Message"])

    def test_update_changes_updated_at(self):
        note = Note.objects.create(title="a", content="b")
        before = note.updated_at
        time.sleep(0.02)
        response = self.client.post(
            f"/notes/{note.id}/update/",
            {"title": " a2 ", "content": " b2 "},
        )
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "a2: b2")
        note.refresh_from_db()
        self.assertEqual(note.title, "a2")
        self.assertEqual(note.content, "b2")
        self.assertGreater(note.updated_at, before)
        self.assertEqual(json.loads(response["X-Message"])["text"], "Saved")

    def test_update_invalid_is_422_and_keeps_stored_note(self):
        note = Note.objects.create(title="a", content="b")
        response = self.client.post(
            f"/notes/{note.id}/update/",
            {"title": "   ", "content": "   "},
        )
        self.assertEqual(response.status_code, 422)
        self.assertIn("Save failed:", response["X-Message"])
        note.refresh_from_db()
        self.assertEqual(note.title, "a")
        self.assertEqual(note.content, "b")

    def test_edit_and_view_partials(self):
        note = Note.objects.create(title="a", content="b")
        edit = self.client.get(f"/notes/{note.id}/edit/")
        self.assertEqual(edit.status_code, 200)
        self.assertContains(edit, "Save")
        self.assertContains(edit, 'value="a"')
        self.assertNotContains(edit, ">Edit<")
        view = self.client.get(f"/notes/{note.id}/")
        self.assertContains(view, "a: b")
        self.assertContains(view, ">Edit<")

    def test_delete(self):
        note = Note.objects.create(title="a", content="b")
        response = self.client.post(f"/notes/{note.id}/delete/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Note.objects.filter(pk=note.id).exists())
        self.assertEqual(json.loads(response["X-Message"])["text"], "Deleted")

    def test_post_requires_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        page = client.get("/")
        self.assertEqual(page.status_code, 200)
        blocked = client.post("/notes/", {"title": "a", "content": "b"})
        self.assertEqual(blocked.status_code, 403)
        token = client.cookies["csrftoken"].value
        allowed = client.post(
            "/notes/",
            {"title": "a", "content": "b"},
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(allowed.status_code, 200)
        self.assertEqual(Note.objects.count(), 1)
