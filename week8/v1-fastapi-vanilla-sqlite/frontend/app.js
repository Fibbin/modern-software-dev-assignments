async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ---------- Notes ----------

let noteMsgTimer = null;

function showNoteMessage(text, type = 'info') {
  const el = document.getElementById('note-msg');
  el.textContent = text;
  el.className = `msg msg-${type}`;
  clearTimeout(noteMsgTimer);
  if (type !== 'error') {
    noteMsgTimer = setTimeout(() => {
      el.textContent = '';
      el.className = 'msg';
    }, 3000);
  }
}

// Returns an error message if title/content are blank after trimming, else null.
function validateNote(title, content) {
  const missing = [];
  if (!title.trim()) missing.push('标题');
  if (!content.trim()) missing.push('内容');
  return missing.length ? `${missing.join('和')}不能为空` : null;
}

async function errorText(res) {
  try {
    const body = await res.json();
    if (typeof body.detail === 'string') return body.detail;
    if (Array.isArray(body.detail)) return body.detail.map((d) => d.msg).join('; ');
  } catch (_) {
    /* fall through */
  }
  return `HTTP ${res.status}`;
}

function renderNoteView(li, note) {
  li.innerHTML = '';
  const text = document.createElement('span');
  text.className = 'note-text';
  text.textContent = `${note.title}: ${note.content}`;

  const editBtn = document.createElement('button');
  editBtn.textContent = '编辑';
  editBtn.onclick = () => renderNoteEdit(li, note);

  const delBtn = document.createElement('button');
  delBtn.textContent = '删除';
  delBtn.onclick = () => deleteNote(li, note);

  li.append(text, editBtn, delBtn);
}

function renderNoteEdit(li, note) {
  li.innerHTML = '';
  const titleInput = document.createElement('input');
  titleInput.value = note.title;
  titleInput.placeholder = 'Title';
  const contentInput = document.createElement('input');
  contentInput.value = note.content;
  contentInput.placeholder = 'Content';

  const saveBtn = document.createElement('button');
  saveBtn.textContent = '保存';
  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = '取消';

  saveBtn.onclick = async () => {
    const title = titleInput.value;
    const content = contentInput.value;
    const err = validateNote(title, content);
    if (err) {
      showNoteMessage(err, 'error');
      return;
    }
    saveBtn.disabled = true;
    try {
      const res = await fetch(`/notes/${note.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });
      if (!res.ok) throw new Error(await errorText(res));
      const updated = await res.json();
      renderNoteView(li, updated);
      showNoteMessage('已保存', 'success');
    } catch (e) {
      saveBtn.disabled = false;
      showNoteMessage(`保存失败：${e.message}`, 'error');
    }
  };
  cancelBtn.onclick = () => renderNoteView(li, note);

  li.append(titleInput, contentInput, saveBtn, cancelBtn);
  titleInput.focus();
}

async function deleteNote(li, note) {
  if (!confirm('确定删除吗？')) return;

  // Optimistic update: remove first, restore at the same position on failure.
  const list = li.parentNode;
  const next = li.nextSibling;
  li.remove();
  try {
    const res = await fetch(`/notes/${note.id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await errorText(res));
    showNoteMessage('已删除', 'success');
  } catch (e) {
    list.insertBefore(li, next && next.parentNode === list ? next : null);
    showNoteMessage(`删除失败：${e.message}`, 'error');
  }
}

async function loadNotes(params = {}) {
  const list = document.getElementById('notes');
  list.innerHTML = '';
  const query = new URLSearchParams(params);
  const notes = await fetchJSON('/notes/?' + query.toString());
  for (const n of notes) {
    const li = document.createElement('li');
    renderNoteView(li, n);
    list.appendChild(li);
  }
}

// ---------- Action Items ----------

async function loadActions(params = {}) {
  const list = document.getElementById('actions');
  list.innerHTML = '';
  const query = new URLSearchParams(params);
  const items = await fetchJSON('/action-items/?' + query.toString());
  for (const a of items) {
    const li = document.createElement('li');
    li.textContent = `${a.description} [${a.completed ? 'done' : 'open'}]`;
    if (!a.completed) {
      const btn = document.createElement('button');
      btn.textContent = 'Complete';
      btn.onclick = async () => {
        await fetchJSON(`/action-items/${a.id}/complete`, { method: 'PUT' });
        loadActions(params);
      };
      li.appendChild(btn);
    } else {
      const btn = document.createElement('button');
      btn.textContent = 'Reopen';
      btn.onclick = async () => {
        await fetchJSON(`/action-items/${a.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completed: false }),
        });
        loadActions(params);
      };
      li.appendChild(btn);
    }
    list.appendChild(li);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('note-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('note-title').value;
    const content = document.getElementById('note-content').value;
    const err = validateNote(title, content);
    if (err) {
      showNoteMessage(err, 'error');
      return;
    }
    try {
      const res = await fetch('/notes/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });
      if (!res.ok) throw new Error(await errorText(res));
    } catch (e2) {
      showNoteMessage(`新建失败：${e2.message}`, 'error');
      return;
    }
    e.target.reset();
    showNoteMessage('已添加', 'success');
    loadNotes();
  });

  document.getElementById('note-search-btn').addEventListener('click', async () => {
    const q = document.getElementById('note-search').value;
    loadNotes({ q });
  });

  document.getElementById('action-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const description = document.getElementById('action-desc').value;
    await fetchJSON('/action-items/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description }),
    });
    e.target.reset();
    loadActions();
  });

  document.getElementById('filter-completed').addEventListener('change', (e) => {
    const checked = e.target.checked;
    loadActions({ completed: checked });
  });

  loadNotes();
  loadActions();
});


