(function () {
  var timer = null;

  function showMessage(text, level) {
    var el = document.getElementById("message");
    if (!el) return;
    el.textContent = text;
    el.className = level === "success" ? "success" : "error";
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    if (level === "success") {
      timer = setTimeout(function () {
        el.textContent = "";
        el.className = "";
        timer = null;
      }, 3000);
    }
  }

  window.showMessage = showMessage;

  function blankMessage(title, content) {
    var titleEmpty = title.trim() === "";
    var contentEmpty = content.trim() === "";
    if (titleEmpty && contentEmpty) return "Title and content cannot be empty";
    if (titleEmpty) return "Title cannot be empty";
    if (contentEmpty) return "Content cannot be empty";
    return "";
  }

  function failurePrefix(elt) {
    if (!elt || !elt.matches) return "Request failed";
    if (elt.matches("[data-delete]")) return "Delete failed";
    if (elt.matches("#create-form")) return "Create failed";
    if (elt.matches("form[data-edit-form]")) return "Save failed";
    if (elt.matches("[data-edit]")) return "Edit failed";
    if (elt.matches("[data-cancel]")) return "Cancel failed";
    return "Request failed";
  }

  function readMessage(xhr) {
    if (!xhr || xhr.status === 0) return false;
    var raw = xhr.getResponseHeader("X-Message");
    if (!raw) return false;
    try {
      var data = JSON.parse(raw);
      showMessage(data.text, data.level);
      return true;
    } catch (err) {
      return false;
    }
  }

  document.body.addEventListener("htmx:confirm", function (evt) {
    var elt = evt.detail.elt;

    if (elt.matches("[data-delete]")) {
      evt.preventDefault();
      if (!window.confirm("Delete this note?")) return;
      var row = elt.closest(".note-row");
      if (row) row.style.display = "none";
      evt.detail.issueRequest(true);
      return;
    }

    if (elt.matches("#create-form, form[data-edit-form]")) {
      var title = elt.querySelector('[name="title"]').value;
      var content = elt.querySelector('[name="content"]').value;
      var msg = blankMessage(title, content);
      if (msg) {
        evt.preventDefault();
        showMessage(msg, "error");
      }
    }
  });

  document.body.addEventListener("htmx:afterRequest", function (evt) {
    var elt = evt.detail.elt;
    var xhr = evt.detail.xhr;
    if (!xhr || xhr.status === 0) return;

    if (!readMessage(xhr) && !evt.detail.successful) {
      var status = (xhr.status ? xhr.status + " " + xhr.statusText : "error");
      showMessage(failurePrefix(elt) + ": " + status, "error");
    }

    if (elt.matches("#create-form") && evt.detail.successful) {
      elt.reset();
    }

    if (elt.matches("form[data-edit-form]") && !evt.detail.successful) {
      var save = elt.querySelector('button[type="submit"]');
      if (save) save.disabled = false;
    }

    if (elt.matches("[data-delete]")) {
      var noteRow = elt.closest(".note-row");
      if (!noteRow) return;
      if (evt.detail.successful) noteRow.remove();
      else noteRow.style.display = "";
    }
  });

  document.body.addEventListener("htmx:sendError", function (evt) {
    var elt = evt.detail.elt;
    if (elt.matches("[data-delete]")) {
      var row = elt.closest(".note-row");
      if (row) row.style.display = "";
    }
    if (elt.matches("form[data-edit-form]")) {
      var save = elt.querySelector('button[type="submit"]');
      if (save) save.disabled = false;
    }
    showMessage(failurePrefix(elt) + ": network error", "error");
  });
})();
