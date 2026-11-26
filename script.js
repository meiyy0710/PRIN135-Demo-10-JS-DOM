
let todos = [
    { id: "1", text: "Task X", hours: 1, completed: false },
    { id: "2", text: "Task Y", hours: 2.5, completed: true },
    { id: "3", text: "Task Z", hours: 6, completed: false }
];

const list = document.getElementById("todo-list");
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const hoursInput = document.getElementById("hours-input");
const countEl = document.getElementById("todo-count");
const clearCompletedBtn = document.getElementById("clear-completed");
const toggleAllBtn = document.getElementById("toggle-all");

let currentFilter = "all";

function getDifficulty(hours) {
    if (hours > 5) return "Hard";
    if (hours > 2) return "Medium";
    return "Easy";
}

function parseHours(value) {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function totalHoursLeft() {
    return todos.reduce((total, todo) => {
        return total + (
            !todo.completed && typeof todo.hours === "number"
                ? todo.hours
                : 0
        );
    }, 0);
}

function visibleTodos() {
    if (currentFilter === "active") {
        return todos.filter(todo => !todo.completed);
    }

    if (currentFilter === "completed") {
        return todos.filter(todo => todo.completed);
    }

    return todos;
}

function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " completed" : "");
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const hours = typeof todo.hours === "number" ? todo.hours : 0;
    const difficulty = getDifficulty(hours);

    const label = document.createElement("span");
    label.classList.add("difficulty");
    label.classList.add(`difficulty-${difficulty.toLowerCase()}`);
    label.textContent = `${difficulty} · ${hours}h`;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete-btn";
    del.textContent = "x";

    li.append(checkbox, text, label, del);

    return li;
}

function render() {
    const items = visibleTodos();
    list.replaceChildren(...items.map(createTodoElement));

    const activeCount = todos.filter(todo => !todo.completed).length;

    if (countEl) {
        countEl.textContent = `${activeCount} task${activeCount !== 1 ? "s" : ""} left · ${totalHoursLeft()}h remaining`;
    }

    if (clearCompletedBtn) {
        clearCompletedBtn.hidden = !todos.some(todo => todo.completed);
    }

    if (toggleAllBtn) {
        toggleAllBtn.textContent =
            todos.length > 0 && todos.every(todo => todo.completed)
                ? "Mark all active"
                : "Complete all";
    }

    document.querySelectorAll(".filter").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.filter === currentFilter);
    });
}

function addTodo(text, hours) {
    todos.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        text,
        hours,
        completed: false
    });

    render();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    render();
}

function editTodo(id, value) {
    const todo = todos.find(todo => todo.id === id);

    if (todo && value.trim()) {
        todo.text = value.trim();
    }

    render();
}

function editHours(id, hours) {
    const todo = todos.find(todo => todo.id === id);

    if (todo) {
        todo.hours = hours;
    }

    render();
}

function toggleTodo(id) {
    const todo = todos.find(todo => todo.id === id);

    if (todo) {
        todo.completed = !todo.completed;
    }

    render();
}

function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    render();
}

function toggleAll() {
    const allDone = todos.length > 0 && todos.every(todo => todo.completed);

    todos.forEach(todo => {
        todo.completed = !allDone;
    });

    render();
}

form.addEventListener("submit", e => {
    e.preventDefault();

    const text = input.value.trim();
    const hours = parseHours(hoursInput.value);

    if (!text) return;

    addTodo(text, hours);

    input.value = "";
    hoursInput.value = "0";
    input.focus();
});

list.addEventListener("click", e => {
    if (e.target.matches(".delete-btn")) {
        const li = e.target.closest(".todo-item");
        deleteTodo(li.dataset.id);
    }
});

list.addEventListener("change", e => {
    if (e.target.matches('input[type="checkbox"]')) {
        const li = e.target.closest(".todo-item");
        toggleTodo(li.dataset.id);
    }
});

clearCompletedBtn.addEventListener("click", clearCompleted);
toggleAllBtn.addEventListener("click", toggleAll);

document.querySelectorAll(".filter").forEach(btn => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        render();
    });
});

function editInPlace(targetEl, editInput, onSave) {
    let finished = false;

    const finish = save => {
        if (finished) return;
        finished = true;

        if (save) {
            onSave(editInput.value);
        } else {
            render();
        }
    };

    editInput.addEventListener("keydown", e => {
        if (e.key === "Enter") {
            finish(true);
        } else if (e.key === "Escape") {
            finish(false);
        }
    });

    editInput.addEventListener("blur", () => finish(true));

    targetEl.replaceWith(editInput);
    editInput.focus();
    editInput.select();
}

function startEditingText(li) {
    const id = li.dataset.id;
    const todo = todos.find(todo => todo.id === id);
    const textEl = li.querySelector(".todo-text");

    if (!todo || !textEl) return;

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;
    editInput.maxLength = 200;
    editInput.setAttribute("aria-label", "Edit task");

    editInPlace(textEl, editInput, value => editTodo(id, value.trim()));
}

function startEditingHours(li) {
    const id = li.dataset.id;
    const todo = todos.find(todo => todo.id === id);
    const labelEl = li.querySelector(".difficulty");

    if (!todo || !labelEl) return;

    const editInput = document.createElement("input");
    editInput.type = "number";
    editInput.className = "edit-input edit-hours";
    editInput.min = "0";
    editInput.step = "0.25";
    editInput.value = typeof todo.hours === "number" ? todo.hours : 0;
    editInput.setAttribute("aria-label", "Edit hours estimate");

    editInPlace(editInput === labelEl ? labelEl : labelEl, editInput, value => editHours(id, parseHours(value)));
}

list.addEventListener("dblclick", e => {
    if (e.target.matches(".todo-text")) {
        startEditingText(e.target.closest(".todo-item"));
    } else if (e.target.matches(".difficulty")) {
        startEditingHours(e.target.closest(".todo-item"));
    }
});

render();
