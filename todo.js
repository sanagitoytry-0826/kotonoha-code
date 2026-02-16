// ========================================
// 定数
// ========================================

const STORAGE_KEYS = {
    tasks: 'todo-app-tasks',
    categories: 'todo-app-categories',
    settings: 'todo-app-settings'
};

const CATEGORY_COLORS = [
    '#e74c3c', '#3498db', '#2ecc71', '#f1c40f',
    '#9b59b6', '#e67e22', '#fd79a8', '#00cec9'
];

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const PRIORITY_LABELS = { high: '高', medium: '中', low: '低' };

const MAX_TASKS = 500;
const MAX_CATEGORIES = 20;

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

// ========================================
// ユーティリティ
// ========================================

function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function formatDateJa(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    return (d.getMonth() + 1) + '月' + d.getDate() + '日(' + WEEKDAYS[d.getDay()] + ')';
}

function isOverdue(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate + 'T00:00:00');
    return due < today;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ========================================
// Storage
// ========================================

function loadFromStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch {
        return fallback;
    }
}

function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.warn('localStorageへの保存に失敗しました:', e);
    }
}

// ========================================
// TaskManager
// ========================================

class TaskManager {
    constructor() {
        this.tasks = loadFromStorage(STORAGE_KEYS.tasks, []);
    }

    save() {
        saveToStorage(STORAGE_KEYS.tasks, this.tasks);
    }

    add(taskData) {
        if (this.tasks.length >= MAX_TASKS) return null;
        const now = new Date().toISOString();
        const task = {
            id: generateId(),
            title: taskData.title.trim(),
            description: (taskData.description || '').trim(),
            categoryId: taskData.categoryId || null,
            dueDate: taskData.dueDate || null,
            priority: taskData.priority || 'medium',
            completed: false,
            createdAt: now,
            updatedAt: now
        };
        this.tasks.unshift(task);
        this.save();
        return task;
    }

    update(id, updates) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return null;
        Object.assign(task, updates, { updatedAt: new Date().toISOString() });
        this.save();
        return task;
    }

    delete(id) {
        const index = this.tasks.findIndex(t => t.id === id);
        if (index === -1) return false;
        this.tasks.splice(index, 1);
        this.save();
        return true;
    }

    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return null;
        task.completed = !task.completed;
        task.updatedAt = new Date().toISOString();
        this.save();
        return task;
    }

    getById(id) {
        return this.tasks.find(t => t.id === id) || null;
    }

    clearCategoryFromTasks(categoryId) {
        let changed = false;
        this.tasks.forEach(t => {
            if (t.categoryId === categoryId) {
                t.categoryId = null;
                changed = true;
            }
        });
        if (changed) this.save();
    }

    getCount() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        return { total, completed, active: total - completed };
    }
}

// ========================================
// CategoryManager
// ========================================

class CategoryManager {
    constructor() {
        this.categories = loadFromStorage(STORAGE_KEYS.categories, []);
    }

    save() {
        saveToStorage(STORAGE_KEYS.categories, this.categories);
    }

    add(name, color) {
        if (this.categories.length >= MAX_CATEGORIES) return null;
        const trimmedName = name.trim();
        if (!trimmedName || trimmedName.length > 30) return null;
        if (this.categories.some(c => c.name === trimmedName)) return null;
        const category = {
            id: 'cat-' + Date.now(),
            name: trimmedName,
            color: color || CATEGORY_COLORS[0]
        };
        this.categories.push(category);
        this.save();
        return category;
    }

    delete(id) {
        const index = this.categories.findIndex(c => c.id === id);
        if (index === -1) return false;
        this.categories.splice(index, 1);
        this.save();
        return true;
    }

    getById(id) {
        return this.categories.find(c => c.id === id) || null;
    }

    getAll() {
        return this.categories;
    }
}

// ========================================
// FilterEngine
// ========================================

class FilterEngine {
    constructor() {
        this.settings = loadFromStorage(STORAGE_KEYS.settings, {
            sortBy: 'createdAt',
            filterStatus: 'all',
            filterCategory: null,
            filterPriority: null
        });
    }

    save() {
        saveToStorage(STORAGE_KEYS.settings, this.settings);
    }

    apply(tasks) {
        let result = tasks.slice();

        // ステータスフィルタ
        if (this.settings.filterStatus === 'active') {
            result = result.filter(t => !t.completed);
        } else if (this.settings.filterStatus === 'completed') {
            result = result.filter(t => t.completed);
        }

        // カテゴリフィルタ
        if (this.settings.filterCategory) {
            result = result.filter(t => t.categoryId === this.settings.filterCategory);
        }

        // 優先度フィルタ
        if (this.settings.filterPriority) {
            result = result.filter(t => t.priority === this.settings.filterPriority);
        }

        // ソート
        result.sort((a, b) => {
            switch (this.settings.sortBy) {
                case 'dueDate': {
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return a.dueDate.localeCompare(b.dueDate);
                }
                case 'priority':
                    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
                case 'title':
                    return a.title.localeCompare(b.title, 'ja');
                case 'createdAt':
                default:
                    return b.createdAt.localeCompare(a.createdAt);
            }
        });

        return result;
    }

    setStatus(status) {
        this.settings.filterStatus = status;
        this.save();
    }

    setCategory(categoryId) {
        this.settings.filterCategory = categoryId || null;
        this.save();
    }

    setPriority(priority) {
        this.settings.filterPriority = priority || null;
        this.save();
    }

    setSortBy(sortBy) {
        this.settings.sortBy = sortBy;
        this.save();
    }
}

// ========================================
// TodoApp
// ========================================

class TodoApp {
    constructor() {
        this.taskManager = new TaskManager();
        this.categoryManager = new CategoryManager();
        this.filterEngine = new FilterEngine();
        this.confirmCallback = null;
        this.selectedColor = CATEGORY_COLORS[0];

        this.cacheElements();
        this.bindEvents();
        this.renderCategorySelects();
        this.renderColorPicker();
        this.restoreFilterUI();
        this.render();
    }

    cacheElements() {
        this.els = {
            addForm: document.getElementById('add-task-form'),
            titleInput: document.getElementById('task-title-input'),
            descInput: document.getElementById('task-desc-input'),
            categorySelect: document.getElementById('task-category-select'),
            dueInput: document.getElementById('task-due-input'),
            prioritySelect: document.getElementById('task-priority-select'),
            toggleDetailsBtn: document.getElementById('toggle-details-btn'),
            formDetails: document.getElementById('form-details'),
            formError: document.getElementById('form-error'),
            taskList: document.getElementById('task-list'),
            emptyState: document.getElementById('empty-state'),
            emptyMessage: document.getElementById('empty-message'),
            taskSummary: document.getElementById('task-summary'),
            filterCategory: document.getElementById('filter-category'),
            filterPriority: document.getElementById('filter-priority'),
            sortSelect: document.getElementById('sort-select'),
            manageCategoriesBtn: document.getElementById('manage-categories-btn'),
            editModal: document.getElementById('edit-modal'),
            editForm: document.getElementById('edit-task-form'),
            editTaskId: document.getElementById('edit-task-id'),
            editTitle: document.getElementById('edit-task-title'),
            editDesc: document.getElementById('edit-task-desc'),
            editCategory: document.getElementById('edit-task-category'),
            editDue: document.getElementById('edit-task-due'),
            editPriority: document.getElementById('edit-task-priority'),
            editFormError: document.getElementById('edit-form-error'),
            cancelEditBtn: document.getElementById('cancel-edit-btn'),
            categoryModal: document.getElementById('category-modal'),
            categoryList: document.getElementById('category-list'),
            addCategoryForm: document.getElementById('add-category-form'),
            categoryNameInput: document.getElementById('category-name-input'),
            colorPicker: document.getElementById('color-picker'),
            categoryFormError: document.getElementById('category-form-error'),
            closeCategoryModalBtn: document.getElementById('close-category-modal-btn'),
            confirmDialog: document.getElementById('confirm-dialog'),
            confirmMessage: document.getElementById('confirm-message'),
            confirmYesBtn: document.getElementById('confirm-yes-btn'),
            confirmNoBtn: document.getElementById('confirm-no-btn')
        };
    }

    bindEvents() {
        // タスク追加フォーム
        this.els.addForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        this.els.toggleDetailsBtn.addEventListener('click', () => {
            this.els.formDetails.classList.toggle('hidden');
            this.els.toggleDetailsBtn.textContent =
                this.els.formDetails.classList.contains('hidden') ? '▼' : '▲';
        });

        // フィルタ/ソート
        document.querySelectorAll('.status-tabs .tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.status-tabs .tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.filterEngine.setStatus(tab.dataset.status);
                this.render();
            });
        });

        this.els.filterCategory.addEventListener('change', () => {
            this.filterEngine.setCategory(this.els.filterCategory.value);
            this.render();
        });

        this.els.filterPriority.addEventListener('change', () => {
            this.filterEngine.setPriority(this.els.filterPriority.value);
            this.render();
        });

        this.els.sortSelect.addEventListener('change', () => {
            this.filterEngine.setSortBy(this.els.sortSelect.value);
            this.render();
        });

        // タスクリスト（イベント委譲）
        this.els.taskList.addEventListener('click', (e) => {
            const card = e.target.closest('.task-card');
            if (!card) return;
            const taskId = card.dataset.id;

            if (e.target.closest('.task-checkbox')) {
                this.toggleTask(taskId, card);
            } else if (e.target.closest('.edit-btn')) {
                this.openEditModal(taskId);
            } else if (e.target.closest('.delete-btn')) {
                this.confirmDelete(taskId);
            }
        });

        // 編集モーダル
        this.els.editForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEdit();
        });
        this.els.cancelEditBtn.addEventListener('click', () => this.closeModal(this.els.editModal));
        this.els.editModal.querySelector('.modal-overlay').addEventListener('click', () => this.closeModal(this.els.editModal));

        // カテゴリ管理モーダル
        this.els.manageCategoriesBtn.addEventListener('click', () => this.openCategoryModal());
        this.els.addCategoryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addCategory();
        });
        this.els.closeCategoryModalBtn.addEventListener('click', () => this.closeModal(this.els.categoryModal));
        this.els.categoryModal.querySelector('.modal-overlay').addEventListener('click', () => this.closeModal(this.els.categoryModal));

        // 削除確認ダイアログ
        this.els.confirmYesBtn.addEventListener('click', () => {
            if (this.confirmCallback) this.confirmCallback();
            this.closeModal(this.els.confirmDialog);
            this.confirmCallback = null;
        });
        this.els.confirmNoBtn.addEventListener('click', () => {
            this.closeModal(this.els.confirmDialog);
            this.confirmCallback = null;
        });
        this.els.confirmDialog.querySelector('.modal-overlay').addEventListener('click', () => {
            this.closeModal(this.els.confirmDialog);
            this.confirmCallback = null;
        });
    }

    // ---- タスクCRUD ----

    addTask() {
        const title = this.els.titleInput.value.trim();
        if (!title) {
            this.showError(this.els.formError, 'タイトルを入力してください');
            return;
        }
        if (title.length > 100) {
            this.showError(this.els.formError, 'タイトルは100文字以内で入力してください');
            return;
        }
        if (this.taskManager.tasks.length >= MAX_TASKS) {
            this.showError(this.els.formError, 'タスク数が上限に達しました（' + MAX_TASKS + '件）');
            return;
        }

        const desc = this.els.descInput.value;
        if (desc.length > 500) {
            this.showError(this.els.formError, '説明は500文字以内で入力してください');
            return;
        }

        const task = this.taskManager.add({
            title: title,
            description: desc,
            categoryId: this.els.categorySelect.value || null,
            dueDate: this.els.dueInput.value || null,
            priority: this.els.prioritySelect.value
        });

        if (task) {
            this.els.addForm.reset();
            this.els.prioritySelect.value = 'medium';
            this.els.formDetails.classList.add('hidden');
            this.els.toggleDetailsBtn.textContent = '▼';
            this.hideError(this.els.formError);
            this.render();
        }
    }

    toggleTask(id, cardEl) {
        const task = this.taskManager.toggleComplete(id);
        if (task) {
            cardEl.classList.toggle('completed', task.completed);
            const checkbox = cardEl.querySelector('.task-checkbox');
            checkbox.textContent = task.completed ? '✓' : '';
            const titleEl = cardEl.querySelector('.task-title');
            if (task.completed) {
                titleEl.style.textDecoration = 'line-through';
                titleEl.style.color = '#888';
            } else {
                titleEl.style.textDecoration = '';
                titleEl.style.color = '';
            }
            this.renderSummary();
        }
    }

    confirmDelete(id) {
        this.els.confirmMessage.textContent = 'このタスクを削除しますか？';
        this.confirmCallback = () => {
            const card = this.els.taskList.querySelector('[data-id="' + id + '"]');
            if (card) {
                card.classList.add('removing');
                card.addEventListener('animationend', () => {
                    this.taskManager.delete(id);
                    this.render();
                }, { once: true });
            } else {
                this.taskManager.delete(id);
                this.render();
            }
        };
        this.openModal(this.els.confirmDialog);
    }

    openEditModal(id) {
        const task = this.taskManager.getById(id);
        if (!task) return;

        this.renderCategorySelect(this.els.editCategory);
        this.els.editTaskId.value = task.id;
        this.els.editTitle.value = task.title;
        this.els.editDesc.value = task.description || '';
        this.els.editCategory.value = task.categoryId || '';
        this.els.editDue.value = task.dueDate || '';
        this.els.editPriority.value = task.priority;
        this.hideError(this.els.editFormError);
        this.openModal(this.els.editModal);
    }

    saveEdit() {
        const id = this.els.editTaskId.value;
        const title = this.els.editTitle.value.trim();

        if (!title) {
            this.showError(this.els.editFormError, 'タイトルを入力してください');
            return;
        }
        if (title.length > 100) {
            this.showError(this.els.editFormError, 'タイトルは100文字以内で入力してください');
            return;
        }

        const desc = this.els.editDesc.value;
        if (desc.length > 500) {
            this.showError(this.els.editFormError, '説明は500文字以内で入力してください');
            return;
        }

        this.taskManager.update(id, {
            title: title,
            description: desc.trim(),
            categoryId: this.els.editCategory.value || null,
            dueDate: this.els.editDue.value || null,
            priority: this.els.editPriority.value
        });

        this.closeModal(this.els.editModal);
        this.render();
    }

    // ---- カテゴリ管理 ----

    openCategoryModal() {
        this.renderCategoryList();
        this.els.categoryNameInput.value = '';
        this.hideError(this.els.categoryFormError);
        this.selectedColor = CATEGORY_COLORS[0];
        this.renderColorPicker();
        this.openModal(this.els.categoryModal);
    }

    addCategory() {
        const name = this.els.categoryNameInput.value.trim();
        if (!name) {
            this.showError(this.els.categoryFormError, 'カテゴリ名を入力してください');
            return;
        }
        if (name.length > 30) {
            this.showError(this.els.categoryFormError, 'カテゴリ名は30文字以内で入力してください');
            return;
        }
        if (this.categoryManager.categories.length >= MAX_CATEGORIES) {
            this.showError(this.els.categoryFormError, 'カテゴリ数が上限に達しました（' + MAX_CATEGORIES + '件）');
            return;
        }

        const category = this.categoryManager.add(name, this.selectedColor);
        if (!category) {
            this.showError(this.els.categoryFormError, '同名のカテゴリが既に存在します');
            return;
        }

        this.els.categoryNameInput.value = '';
        this.hideError(this.els.categoryFormError);
        this.renderCategoryList();
        this.renderCategorySelects();
    }

    deleteCategory(id) {
        this.els.confirmMessage.textContent = 'このカテゴリを削除しますか？関連するタスクのカテゴリは「なし」になります。';
        this.confirmCallback = () => {
            this.categoryManager.delete(id);
            this.taskManager.clearCategoryFromTasks(id);
            if (this.filterEngine.settings.filterCategory === id) {
                this.filterEngine.setCategory(null);
                this.els.filterCategory.value = '';
            }
            this.renderCategoryList();
            this.renderCategorySelects();
            this.render();
        };
        this.openModal(this.els.confirmDialog);
    }

    // ---- レンダリング ----

    render() {
        const filteredTasks = this.filterEngine.apply(this.taskManager.tasks);
        this.renderTaskList(filteredTasks);
        this.renderSummary();
    }

    renderTaskList(tasks) {
        if (tasks.length === 0) {
            this.els.taskList.innerHTML = '';
            this.els.emptyState.classList.remove('hidden');
            const hasAnyTasks = this.taskManager.tasks.length > 0;
            this.els.emptyMessage.textContent = hasAnyTasks
                ? '条件に一致するタスクはありません'
                : 'タスクを追加してみましょう！';
            return;
        }

        this.els.emptyState.classList.add('hidden');
        this.els.taskList.innerHTML = tasks.map(task => this.renderTaskCard(task)).join('');
    }

    renderTaskCard(task) {
        const category = task.categoryId ? this.categoryManager.getById(task.categoryId) : null;
        const overdue = !task.completed && isOverdue(task.dueDate);

        let metaHtml = '';
        if (category) {
            metaHtml += '<span class="category-badge" style="background:' + escapeHtml(category.color) + '">'
                + escapeHtml(category.name) + '</span>';
        }
        if (task.dueDate) {
            metaHtml += '<span class="task-due' + (overdue ? ' overdue' : '') + '">'
                + (overdue ? '期限切れ: ' : '') + escapeHtml(formatDateJa(task.dueDate)) + '</span>';
        }

        return '<div class="task-card' + (task.completed ? ' completed' : '') + '" data-id="' + escapeHtml(task.id) + '">'
            + '<button class="task-checkbox" type="button" aria-label="完了切り替え">'
            + (task.completed ? '✓' : '') + '</button>'
            + '<div class="task-info">'
            + '<div class="task-title">' + escapeHtml(task.title) + '</div>'
            + (metaHtml ? '<div class="task-meta">' + metaHtml
                + '<span class="priority-dot ' + task.priority + '" title="優先度: ' + PRIORITY_LABELS[task.priority] + '"></span>'
                + '</div>' : '<div class="task-meta"><span class="priority-dot ' + task.priority + '" title="優先度: ' + PRIORITY_LABELS[task.priority] + '"></span></div>')
            + '</div>'
            + '<div class="task-actions">'
            + '<button class="edit-btn" type="button" title="編集">✏️</button>'
            + '<button class="delete-btn" type="button" title="削除">🗑️</button>'
            + '</div>'
            + '</div>';
    }

    renderSummary() {
        const count = this.taskManager.getCount();
        this.els.taskSummary.textContent =
            '全 ' + count.total + ' 件 ／ 未完了 ' + count.active + ' 件 ／ 完了 ' + count.completed + ' 件';
    }

    renderCategorySelects() {
        this.renderCategorySelect(this.els.categorySelect);
        this.renderCategorySelect(this.els.filterCategory, true);
        this.renderCategorySelect(this.els.editCategory);
    }

    renderCategorySelect(selectEl, isFilter) {
        const categories = this.categoryManager.getAll();
        const currentVal = selectEl.value;

        if (isFilter) {
            selectEl.innerHTML = '<option value="">全カテゴリ</option>';
        } else {
            selectEl.innerHTML = '<option value="">カテゴリなし</option>';
        }

        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            selectEl.appendChild(option);
        });

        selectEl.value = currentVal;
    }

    renderCategoryList() {
        const categories = this.categoryManager.getAll();
        if (categories.length === 0) {
            this.els.categoryList.innerHTML = '<p style="color:#888;font-size:13px;padding:8px 0;">カテゴリがありません</p>';
            return;
        }

        this.els.categoryList.innerHTML = categories.map(cat =>
            '<div class="category-item" data-id="' + escapeHtml(cat.id) + '">'
            + '<span class="category-color-dot" style="background:' + escapeHtml(cat.color) + '"></span>'
            + '<span class="category-item-name">' + escapeHtml(cat.name) + '</span>'
            + '<button type="button" class="category-delete-btn" title="削除">✕</button>'
            + '</div>'
        ).join('');

        this.els.categoryList.querySelectorAll('.category-delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.closest('.category-item').dataset.id;
                this.deleteCategory(id);
            });
        });
    }

    renderColorPicker() {
        this.els.colorPicker.innerHTML = CATEGORY_COLORS.map(color =>
            '<button type="button" class="color-option' + (color === this.selectedColor ? ' selected' : '') + '" '
            + 'style="background:' + color + '" data-color="' + color + '"></button>'
        ).join('');

        this.els.colorPicker.querySelectorAll('.color-option').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectedColor = btn.dataset.color;
                this.els.colorPicker.querySelectorAll('.color-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
            });
        });
    }

    restoreFilterUI() {
        const s = this.filterEngine.settings;

        document.querySelectorAll('.status-tabs .tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.status === s.filterStatus);
        });

        this.els.filterCategory.value = s.filterCategory || '';
        this.els.filterPriority.value = s.filterPriority || '';
        this.els.sortSelect.value = s.sortBy || 'createdAt';
    }

    // ---- モーダルヘルパー ----

    openModal(modalEl) {
        modalEl.classList.remove('hidden');
    }

    closeModal(modalEl) {
        modalEl.classList.add('hidden');
    }

    showError(el, message) {
        el.textContent = message;
        el.classList.remove('hidden');
    }

    hideError(el) {
        el.textContent = '';
        el.classList.add('hidden');
    }
}

// ========================================
// 起動
// ========================================

window.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
