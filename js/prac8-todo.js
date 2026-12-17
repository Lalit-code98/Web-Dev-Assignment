let tasks = [];
let currentFilter = "all";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const dateInput = document.querySelector("#task-date");
const priorityInput = document.querySelector("#task-priority");
const list = document.querySelector("#task-list");
const countEl = document.querySelector("#task-count");
const clearBtn = document.querySelector("#clear-btn");
const filterBtns = document.querySelectorAll(".filter-btn");

function render() {
  list.innerHTML = "";
  const today = new Date().toISOString().split("T")[0];

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item " + task.priority + (task.done ? " done" : "");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.className = "toggle-box";

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text; // Safe from XSS
    span.title = "Double-click to edit";

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "×";

    li.appendChild(checkbox);
    li.appendChild(span);

    if (task.dueDate) {
      const dateSpan = document.createElement("span");
      dateSpan.className = "task-date";
      if (!task.done && task.dueDate < today) {
        dateSpan.classList.add("overdue");
      }
      dateSpan.textContent = task.dueDate;
      li.appendChild(dateSpan);
    }

    li.appendChild(delBtn);
    list.appendChild(li);
  });

  const left = tasks.filter((t) => !t.done).length;
  countEl.textContent = left + (left === 1 ? " task left" : " tasks left");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text: text,
    done: false,
    dueDate: dateInput.value,
    priority: priorityInput.value
  });

  input.value = "";
  dateInput.value = "";
  render();
});

list.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.matches(".toggle-box")) {
    const task = tasks.find((t) => t.id === id);
    if (task) task.done = !task.done;
    render();
  }

  if (e.target.matches(".delete-btn")) {
    tasks = tasks.filter((t) => t.id !== id);
    render();
  }
});

list.addEventListener("dblclick", (e) => {
  if (!e.target.matches(".task-text")) return;
  const li = e.target.closest("li");
  const id = Number(li.dataset.id);
  const task = tasks.find((t) => t.id === id);

  const newText = prompt("Edit task:", task.text);
  if (newText && newText.trim()) {
    task.text = newText.trim();
    render();
  }
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  render();
});

render();
