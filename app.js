// DOM Elements
const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const dueTimeInput = document.getElementById('dueTimeInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyMessage = document.getElementById('emptyMessage');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

// Stats Elements
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');

// Date Time Elements
const currentDateEl = document.getElementById('currentDate');
const currentTimeEl = document.getElementById('currentTime');

// Tasks Array
let tasks = [];
let currentFilter = 'all';

// ==========================================
// DATE & TIME FUNCTIONS
// ==========================================

// Update date and time display
function updateDateTime() {
    const now = new Date();

    // Format date
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString('en-US', dateOptions);

    // Format time
    const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
    currentTimeEl.textContent = now.toLocaleTimeString('en-US', timeOptions);
}

// Format due date for display
function formatDueDate(dateString, timeString) {
    if (!dateString) return null;

    // Parse the date
    const dueDate = new Date(dateString);

    // Format the date part
    const dateStr = dueDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });

    // Format the time part if provided
    let timeStr = '';
    if (timeString) {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        timeStr = ` at ${hour12}:${minutes} ${ampm}`;
    }

    return { text: dateStr + timeStr, status: '' };
}

// ==========================================
// LOCAL STORAGE FUNCTIONS
// ==========================================

function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ==========================================
// TASK MANAGEMENT FUNCTIONS
// ==========================================

function generateId() {
    return Date.now().toString();
}

// Add new task
function addTask() {
    const text = taskInput.value.trim();
    const dueDate = dueDateInput.value;
    const dueTime = dueTimeInput.value;

    if (text === '') {
        alert('Please enter a task!');
        return;
    }

    const newTask = {
        id: generateId(),
        text: text,
        completed: false,
        dueDate: dueDate || null,
        dueTime: dueTime || null
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = '';
    dueDateInput.value = '';
    dueTimeInput.value = '';
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Edit task
function editTask(id) {
    const taskItem = document.querySelector(`[data-id="${id}"]`);
    const task = tasks.find(t => t.id === id);

    if (!taskItem || !task) return;

    const taskTextSpan = taskItem.querySelector('.task-text');
    const taskButtons = taskItem.querySelector('.task-buttons');

    // Create edit input
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = task.text;

    // Replace text with input
    taskTextSpan.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    // Update buttons
    taskButtons.innerHTML = `
        <button class="save-btn">Save</button>
        <button class="delete-btn">Cancel</button>
    `;

    const saveBtn = taskButtons.querySelector('.save-btn');
    saveBtn.addEventListener('click', () => saveEdit(id, editInput.value));

    const cancelBtn = taskButtons.querySelector('.delete-btn');
    cancelBtn.addEventListener('click', () => renderTasks());

    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveEdit(id, editInput.value);
    });

    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') renderTasks();
    });
}

// Save edited task
function saveEdit(id, newText) {
    const trimmedText = newText.trim();

    if (trimmedText === '') {
        alert('Task cannot be empty!');
        return;
    }

    const task = tasks.find(t => t.id === id);
    if (task) {
        task.text = trimmedText;
        saveTasks();
        renderTasks();
    }
}

// Clear completed tasks
function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
}

// ==========================================
// FILTER FUNCTIONS
// ==========================================

function getFilteredTasks() {
    if (currentFilter === 'pending') {
        return tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        return tasks.filter(task => task.completed);
    }
    return tasks;
}

function setFilter(filter) {
    currentFilter = filter;

    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    renderTasks();
}

// ==========================================
// UI RENDERING
// ==========================================

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
}

function renderTasks() {
    const filteredTasks = getFilteredTasks();

    taskList.innerHTML = '';

    if (filteredTasks.length === 0) {
        emptyMessage.classList.remove('hidden');
    } else {
        emptyMessage.classList.add('hidden');
    }

    const hasCompleted = tasks.some(task => task.completed);
    clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.completed ? ' completed' : '');
        li.setAttribute('data-id', task.id);

        // Due date HTML - show below task name
        let dueDateHtml = '';
        if (task.dueDate) {
            const dueInfo = formatDueDate(task.dueDate, task.dueTime);
            dueDateHtml = `<div class="due-date-line ${dueInfo.status}">📅 Due: ${dueInfo.text}</div>`;
        }

        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <span class="task-text">${task.text}</span>
                ${dueDateHtml}
            </div>
            <div class="task-buttons">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        // Event listeners
        const checkbox = li.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleTask(task.id));

        const editBtn = li.querySelector('.edit-btn');
        editBtn.addEventListener('click', () => editTask(task.id));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        taskList.appendChild(li);
    });

    updateStats();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
        setFilter(this.dataset.filter);
    });
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// ==========================================
// INITIALIZE
// ==========================================

setInterval(updateDateTime, 1000);
loadTasks();
renderTasks();
updateDateTime();
