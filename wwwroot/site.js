const uri = 'api/todoitems';
let todos = [];

function getItems() {
    fetch(uri)
        .then(response => response.json())
        .then(data => _displayItems(data))
        .catch(error => console.error('Unable to get items.', error));
}

function addItem() {
    const input = document.getElementById('add-name');
    const name = input.value.trim();
    if (!name) {
        input.focus();
        return;
    }

    const item = { isComplete: false, name };

    fetch(uri, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
    })
        .then(response => response.json())
        .then(() => {
            getItems();
            input.value = '';
            input.focus();
        })
        .catch(error => console.error('Unable to add item.', error));
}

function deleteItem(id) {
    const el = document.querySelector(`[data-id="${id}"]`);
    if (el) {
        el.classList.add('removing');
        setTimeout(() => {
            fetch(`${uri}/${id}`, { method: 'DELETE' })
                .then(() => getItems())
                .catch(error => console.error('Unable to delete item.', error));
        }, 250);
    } else {
        fetch(`${uri}/${id}`, { method: 'DELETE' })
            .then(() => getItems())
            .catch(error => console.error('Unable to delete item.', error));
    }
}

function displayEditForm(id) {
    const item = todos.find(item => item.id === id);
    if (!item) return;

    document.getElementById('edit-name').value = item.name;
    document.getElementById('edit-id').value = item.id;
    document.getElementById('edit-isComplete').checked = item.isComplete;

    const form = document.getElementById('editForm');
    form.style.display = 'block';
    document.getElementById('edit-name').focus();
}

function updateItem() {
    const itemId = document.getElementById('edit-id').value;
    const item = {
        id: parseInt(itemId, 10),
        isComplete: document.getElementById('edit-isComplete').checked,
        name: document.getElementById('edit-name').value.trim()
    };

    fetch(`${uri}/${itemId}`, {
        method: 'PUT',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
    })
        .then(() => {
            getItems();
            closeInput();
        })
        .catch(error => console.error('Unable to update item.', error));

    return false;
}

function closeInput() {
    document.getElementById('editForm').style.display = 'none';
}

function _displayCount(itemCount) {
    const name = itemCount === 1 ? 'task' : 'tasks';
    const done = todos.filter(t => t.isComplete).length;
    const text = itemCount === 0
        ? 'no tasks yet'
        : done > 0
            ? `${done} of ${itemCount} ${name} complete`
            : `${itemCount} ${name}`;
    document.getElementById('counter').textContent = text;
}

function _displayItems(data) {
    todos = data;
    const tBody = document.getElementById('todos');
    const empty = document.getElementById('empty-state');

    tBody.innerHTML = '';
    _displayCount(data.length);

    if (data.length === 0) {
        empty.style.display = 'block';
        return;
    }
    empty.style.display = 'none';

    data.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'task-item' + (item.isComplete ? ' complete' : '');
        li.setAttribute('data-id', item.id);
        li.style.animationDelay = `${index * 40}ms`;

        li.innerHTML = `
      <button
        class="circle-btn"
        onclick="toggleComplete(${item.id})"
        aria-label="${item.isComplete ? 'Mark incomplete' : 'Mark complete'}"
      >
        <svg viewBox="0 0 12 10" fill="none">
          <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>

      <span class="task-name">${_escapeHtml(item.name)}</span>

      <div class="task-actions">
        <button class="action-btn" onclick="displayEditForm(${item.id})" aria-label="Edit task">
          <svg viewBox="0 0 16 16" fill="none">
            <path d="M11.5 2.5a1.5 1.5 0 0 1 2.121 2.121L5.5 12.743 2 13.5l.757-3.5 8.743-7.5z" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="action-btn del" onclick="deleteItem(${item.id})" aria-label="Delete task">
          <svg viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M5 4V2.5A.5.5 0 0 1 5.5 2h5a.5.5 0 0 1 .5.5V4M6 7.5v4M10 7.5v4M3 4l.75 9.25A.75.75 0 0 0 4.5 14h7a.75.75 0 0 0 .75-.75L13 4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    `;

        tBody.appendChild(li);
    });
}

function toggleComplete(id) {
    const item = todos.find(t => t.id === id);
    if (!item) return;

    const updated = { ...item, isComplete: !item.isComplete };

    fetch(`${uri}/${id}`, {
        method: 'PUT',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
    })
        .then(() => getItems())
        .catch(error => console.error('Unable to update item.', error));
}

function _escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}