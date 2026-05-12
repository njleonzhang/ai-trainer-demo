const ALL_TASKS = [
  { id: 'task1', title: '学生成绩管理系统', difficulty: 1, description: '结构体 + 排序 + 字符串查询', points: ['结构体定义', '数组操作', '冒泡排序', '字符串比较'] },
  { id: 'task2', title: '单链表操作', difficulty: 2, description: '动态内存管理 + 指针操作', points: ['动态内存分配', '指针操作', '链表结构', '内存释放'] },
  { id: 'task3', title: '文件读写与词频统计', difficulty: 2, description: '文件操作 + 字符串处理', points: ['文件读写', '字符串处理', '哈希思想', '排序'] },
  { id: 'task4', title: '简易计算器', difficulty: 1, description: '函数封装 + 输入解析', points: ['函数封装', 'switch分支', '输入解析', '错误处理'] },
  { id: 'task5', title: '学生信息数据库', difficulty: 3, description: '结构体数组 + 文件持久化 CRUD', points: ['结构体数组', '文件持久化', 'CRUD操作', '菜单设计'] },
  { id: 'task6', title: '迷宫求解 (BFS/DFS)', difficulty: 3, description: '二维数组 + 图搜索算法', points: ['二维数组', 'BFS/DFS算法', '队列/栈', '路径回溯'] }
];

const STORAGE_KEY = 'taa_task_status';

// Login check
(function() {
  const name = localStorage.getItem('taa_username');
  if (!name) {
    window.location.href = 'login.html';
    return;
  }
  const el = document.getElementById('header-user');
  el.textContent = '👤 ' + name;
  el.title = '点击退出登录';
  el.addEventListener('click', () => {
    localStorage.removeItem('taa_username');
    window.location.href = 'login.html';
  });
})();

function loadStatus() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveStatus(status) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(status));
}

function renderStats(status) {
  const completed = Object.values(status).filter(s => s === 'done').length;
  const inProgress = Object.values(status).filter(s => s === 'doing').length;
  const total = ALL_TASKS.length;
  const pending = total - completed - inProgress;
  const pct = Math.round((completed / total) * 100);

  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-inprogress').textContent = inProgress;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = pct + '%';
}

function renderCards(status) {
  const container = document.getElementById('task-cards');
  container.innerHTML = ALL_TASKS.map(task => {
    const st = status[task.id] || 'new';
    const stars = '⭐'.repeat(task.difficulty);

    let statusBadge;
    if (st === 'done') {
      statusBadge = '<span class="task-status done">✅ 已完成</span>';
    } else if (st === 'doing') {
      statusBadge = '<span class="task-status doing">🔄 进行中</span>';
    } else {
      statusBadge = '<span class="task-status new">⬜ 待完成</span>';
    }

    return `
      <div class="task-card ${st}" data-task-id="${task.id}">
        <div class="task-card-header">
          <h3>${task.title}</h3>
          ${statusBadge}
        </div>
        <p class="task-card-desc">${task.description}</p>
        <div class="task-card-meta">
          <span class="task-difficulty">难度：${stars}</span>
          <span class="task-points">${task.points.map(p => `<span class="point-tag">${p}</span>`).join('')}</span>
        </div>
        <div class="task-card-actions">
          ${st === 'done' ? '<button class="btn-redo">🔄 重新练习</button>' : ''}
          <a href="code.html?task=${task.id}" class="btn-start">${st === 'done' ? '查看' : st === 'doing' ? '继续' : '开始练习'}</a>
        </div>
      </div>
    `;
  }).join('');

  // Click handlers
  container.querySelectorAll('.task-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a') || e.target.closest('.btn-redo')) return;
      const taskId = card.dataset.taskId;
      window.location.href = `code.html?task=${taskId}`;
    });
  });

  container.querySelectorAll('.btn-redo').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const taskId = btn.closest('.task-card').dataset.taskId;
      const s = loadStatus();
      s[taskId] = 'doing';
      saveStatus(s);
      location.reload();
    });
  });
}

// Init
const status = loadStatus();
renderStats(status);
renderCards(status);
