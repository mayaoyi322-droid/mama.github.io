class QuadrantApp {
    constructor() {
        this.tasks = [];
        this.editingTaskId = null;
        
        this.initElements();
        this.loadTasks();
        this.setupEventListeners();
        this.setDefaultDate();
        this.render();
    }

    initElements() {
        // 输入元素
        this.taskInput = document.getElementById('taskInput');
        this.deadlineInput = document.getElementById('deadlineInput');
        this.importanceSelect = document.getElementById('importanceSelect');
        this.urgencySelect = document.getElementById('urgencySelect');
        this.addBtn = document.getElementById('addBtn');

        // 四象限容器
        this.quadrant1 = document.getElementById('quadrant1');
        this.quadrant2 = document.getElementById('quadrant2');
        this.quadrant3 = document.getElementById('quadrant3');
        this.quadrant4 = document.getElementById('quadrant4');

        // 计数元素
        this.q1Count = document.getElementById('q1Count');
        this.q2Count = document.getElementById('q2Count');
        this.q3Count = document.getElementById('q3Count');
        this.q4Count = document.getElementById('q4Count');
        this.todayCount = document.getElementById('todayCount');
        this.weekCount = document.getElementById('weekCount');
        this.pendingCount = document.getElementById('pendingCount');
        this.completedCount = document.getElementById('completedCount');

        // 模态框
        this.editModal = document.getElementById('editModal');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.editDeadlineInput = document.getElementById('editDeadlineInput');
        this.editImportanceSelect = document.getElementById('editImportanceSelect');
        this.editUrgencySelect = document.getElementById('editUrgencySelect');
        this.modalClose = document.getElementById('modalClose');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.saveBtn = document.getElementById('saveBtn');

        this.emptyState = document.getElementById('emptyState');
    }

    setupEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        this.modalClose.addEventListener('click', () => this.closeModal());
        this.cancelBtn.addEventListener('click', () => this.closeModal());
        this.saveBtn.addEventListener('click', () => this.saveTask());

        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) this.closeModal();
        });

        this.editTaskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveTask();
        });
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        this.deadlineInput.value = today;
    }

    addTask() {
        const text = this.taskInput.value.trim();
        const deadline = this.deadlineInput.value;

        if (!text) {
            alert('请输入任务内容');
            return;
        }

        if (!deadline) {
            alert('请选择截止日期');
            return;
        }

        const task = {
            id: Date.now(),
            text: text,
            deadline: deadline,
            importance: this.importanceSelect.value,
            urgency: this.urgencySelect.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.resetForm();
        this.render();
    }

    resetForm() {
        this.taskInput.value = '';
        this.importanceSelect.value = 'low';
        this.urgencySelect.value = 'normal';
        this.setDefaultDate();
    }

    deleteTask(id) {
        if (confirm('确定要删除这个任务吗？')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.render();
        }
    }

    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    openEditModal(id) {
        this.editingTaskId = id;
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.editTaskInput.value = task.text;
            this.editDeadlineInput.value = task.deadline;
            this.editImportanceSelect.value = task.importance;
            this.editUrgencySelect.value = task.urgency;
            this.editModal.classList.add('show');
            this.editTaskInput.focus();
        }
    }

    closeModal() {
        this.editModal.classList.remove('show');
        this.editingTaskId = null;
    }

    saveTask() {
        const text = this.editTaskInput.value.trim();
        const deadline = this.editDeadlineInput.value;

        if (!text) {
            alert('任务内容不能为空');
            return;
        }

        if (!deadline) {
            alert('请选择截止日期');
            return;
        }

        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (task) {
            task.text = text;
            task.deadline = deadline;
            task.importance = this.editImportanceSelect.value;
            task.urgency = this.editUrgencySelect.value;
            this.saveTasks();
            this.closeModal();
            this.render();
        }
    }

    // 获取象限（根据importance和urgency）
    getQuadrant(task) {
        if (task.importance === 'high') {
            if (task.urgency === 'urgent') return 1;
            return 2;
        } else {
            if (task.urgency === 'urgent') return 3;
            return 4;
        }
    }

    // 计算天数差
    getDaysDiff(dateStr) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const taskDate = new Date(dateStr);
        taskDate.setHours(0, 0, 0, 0);
        
        const diff = taskDate - today;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    // 判断是否在本周
    isThisWeek(dateStr) {
        const today = new Date();
        const taskDate = new Date(dateStr);
        
        const currentDay = today.getDay();
        const daysUntilSunday = 7 - currentDay;
        
        const weekEnd = new Date(today);
        weekEnd.setDate(weekEnd.getDate() + daysUntilSunday);
        weekEnd.setHours(23, 59, 59, 999);
        
        return taskDate <= weekEnd && taskDate >= today;
    }

    // 判断是否在本月
    isThisMonth(dateStr) {
        const today = new Date();
        const taskDate = new Date(dateStr);
        
        return taskDate.getMonth() === today.getMonth() && 
               taskDate.getFullYear() === today.getFullYear();
    }

    // 格式化日期显示
    formatDeadline(dateStr) {
        const daysDiff = this.getDaysDiff(dateStr);
        
        if (daysDiff === 0) return '今天';
        if (daysDiff === 1) return '明天';
        if (daysDiff === -1) return '已过期';
        if (daysDiff < -1) return '已过期 ' + Math.abs(daysDiff) + '天';
        if (daysDiff > 0) return daysDiff + '天后';
    }

    // 是否应该标记为"Soon"（即将截止）
    isDeadlineSoon(dateStr) {
        const daysDiff = this.getDaysDiff(dateStr);
        return daysDiff >= 0 && daysDiff <= 3;
    }

    // 获取活跃任务（未完成）
    getActiveTasks() {
        return this.tasks.filter(t => !t.completed);
    }

    // 创建任务元素
    createTaskElement(task) {
        const div = document.createElement('div');
        const quadrant = this.getQuadrant(task);
        const daysDiff = this.getDaysDiff(task.deadline);
        
        div.className = `task-item q${quadrant} ${task.completed ? 'completed' : ''}`;
        
        const deadlineText = this.formatDeadline(task.deadline);
        const isSoon = this.isDeadlineSoon(task.deadline);

        div.innerHTML = `
            <div class="task-header">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="app.toggleComplete(${task.id})"
                >
                <span class="task-text">${this.escapeHtml(task.text)}</span>
            </div>
            <div class="task-meta">
                <span class="task-deadline ${isSoon ? 'soon' : ''}">${deadlineText}</span>
                <span class="task-actions">
                    <button 
                        class="task-btn edit-btn"
                        onclick="app.openEditModal(${task.id})"
                        title="编辑"
                    >✏️</button>
                    <button 
                        class="task-btn delete-btn"
                        onclick="app.deleteTask(${task.id})"
                        title="删除"
                    >🗑️</button>
                </span>
            </div>
        `;

        return div;
    }

    // 防止XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 渲染四象限
    renderQuadrants() {
        // 清空所有象限
        this.quadrant1.innerHTML = '';
        this.quadrant2.innerHTML = '';
        this.quadrant3.innerHTML = '';
        this.quadrant4.innerHTML = '';

        // 统计各象限任务
        let counts = [0, 0, 0, 0];

        this.tasks.forEach(task => {
            const quadrant = this.getQuadrant(task);
            const element = this.createTaskElement(task);

            switch(quadrant) {
                case 1:
                    this.quadrant1.appendChild(element);
                    counts[0]++;
                    break;
                case 2:
                    this.quadrant2.appendChild(element);
                    counts[1]++;
                    break;
                case 3:
                    this.quadrant3.appendChild(element);
                    counts[2]++;
                    break;
                case 4:
                    this.quadrant4.appendChild(element);
                    counts[3]++;
                    break;
            }
        });

        // 更新计数
        this.q1Count.textContent = counts[0];
        this.q2Count.textContent = counts[1];
        this.q3Count.textContent = counts[2];
        this.q4Count.textContent = counts[3];

        // 显示/隐藏空状态
        this.emptyState.style.display = this.tasks.length === 0 ? 'block' : 'none';
    }

    // 更新统计信息
    updateStats() {
        const today = new Date().toISOString().split('T')[0];
        
        let todayTasks = 0;
        let weekTasks = 0;
        let pendingTasks = 0;
        let completedTasks = 0;

        this.tasks.forEach(task => {
            if (task.completed) {
                completedTasks++;
            } else {
                pendingTasks++;
                if (task.deadline === today) {
                    todayTasks++;
                }
                if (this.isThisWeek(task.deadline)) {
                    weekTasks++;
                }
            }
        });

        this.todayCount.textContent = todayTasks;
        this.weekCount.textContent = weekTasks;
        this.pendingCount.textContent = pendingTasks;
        this.completedCount.textContent = completedTasks;
    }

    // 完整渲染
    render() {
        this.renderQuadrants();
        this.updateStats();
    }

    // 保存到LocalStorage
    saveTasks() {
        localStorage.setItem('quadrantTasks', JSON.stringify(this.tasks));
    }

    // 从LocalStorage加载
    loadTasks() {
        const saved = localStorage.getItem('quadrantTasks');
        if (saved) {
            try {
                this.tasks = JSON.parse(saved);
            } catch (e) {
                console.error('加载任务失败:', e);
                this.tasks = [];
            }
        }
    }
}

// 应用初始化
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new QuadrantApp();
});
