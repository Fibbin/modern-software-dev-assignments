from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("notes/", views.create_note, name="note-create"),
    path("notes/<int:pk>/edit/", views.edit_note, name="note-edit"),
    path("notes/<int:pk>/", views.view_note, name="note-view"),
    path("notes/<int:pk>/update/", views.update_note, name="note-update"),
    path("notes/<int:pk>/delete/", views.delete_note, name="note-delete"),
]
