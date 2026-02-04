// ==================== DATA MANAGEMENT ====================

let tasks = [];
let currentFilter = 'all';
let searchQuery = '';

// Load tasks from localStorage on page load
function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    }
    renderTasks();
    updateStats();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ==================== TASK OPERATIONS ====================

// Add new task
function addTask() {
    const input = document.getElementById('taskInput');
    const priority = document.getElementById('prioritySelect').value;
    const text = input.value.trim();

    if (text === '') {
        alert('TASK DESCRIPTION REQUIRED');
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: priority,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task); // Add to beginning of array
    saveTasks();
    renderTasks();
    updateStats();
    
    input.value = '';
    input.focus();
}

// Toggle task completion
function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
    updateStats();
}

// Delete task
function deleteTask(id) {
    if (confirm('DELETE THIS TASK?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// ==================== FILTERING & SEARCH ====================

// Filter tasks by status or priority
function filterTasks(filter) {
    currentFilter = filter;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Search tasks
document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderTasks();
});

// Get filtered tasks based on current filter and search
function getFilteredTasks() {
    let filtered = tasks;

    // Apply status/priority filter
    switch(currentFilter) {
        case 'active':
            filtered = filtered.filter(task => !task.completed);
            break;
        case 'completed':
            filtered = filtered.filter(task => task.completed);
            break;
        case 'high':
        case 'medium':
        case 'low':
            filtered = filtered.filter(task => task.priority === currentFilter);
            break;
    }

    // Apply search filter
    if (searchQuery) {
        filtered = filtered.filter(task => 
            task.text.toLowerCase().includes(searchQuery)
        );
    }

    return filtered;
}

// ==================== RENDERING ====================

// Render tasks to DOM
function renderTasks() {
    const taskList = document.getElementById('taskList');
    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">∅</div>
                <div>NO TASKS FOUND</div>
            </div>
        `;
        return;
    }

    taskList.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <div class="checkbox ${task.completed ? 'checked' : ''}" 
                 onclick="toggleTask(${task.id})"></div>
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="priority-badge priority-${task.priority}">${task.priority}</div>
            <div class="task-date">${formatDate(task.createdAt)}</div>
            <button class="delete-btn" onclick="deleteTask(${task.id})">DELETE</button>
        </div>
    `).join('');
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const active = total - completed;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('activeTasks').textContent = active;
    document.getElementById('completedTasks').textContent = completed;
}

// ==================== UTILITIES ====================

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'TODAY';
    if (days === 1) return 'YESTERDAY';
    if (days < 7) return `${days}D AGO`;
    
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
    }).toUpperCase();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== EVENT LISTENERS ====================

// Allow Enter key to add task
document.getElementById('taskInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Initialize app
loadTasks();
