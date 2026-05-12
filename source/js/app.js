import Editor from './editor.js';
import ConversationPanel from './conversation-panel.js';
import Report from './report.js';

const STORAGE_KEY = 'taa_task_status';

class App {
  constructor() {
    this.editor = new Editor('editor-container');
    this.report = new Report();
  }

  async init() {
    const name = localStorage.getItem('taa_username');
    if (!name) {
      window.location.href = 'login.html';
      return;
    }
    const userEl = document.getElementById('header-user');
    userEl.textContent = '👤 ' + name;
    userEl.title = '点击退出登录';
    userEl.addEventListener('click', () => {
      localStorage.removeItem('taa_username');
      window.location.href = 'login.html';
    });

    const params = new URLSearchParams(window.location.search);
    const taskId = params.get('task') || 'task1';

    const taskModule = await import(`../tasks/${taskId}.js`);
    this.task = taskModule.default;

    this._markStatus(taskId, 'doing');

    document.getElementById('task-title').textContent = this.task.title;

    await this.editor.init(this.task.starterCode);

    this.convPanel = new ConversationPanel(() => this.editor.getCode());

    this.editor.onChange(() => {
      this.convPanel.triggerHint(this.editor.getCode());
    });

    this._renderTaskInfo();

    document.getElementById('complete-btn').addEventListener('click', () => {
      this.report.showConfirm(async () => {
        await this.report.generate(this.editor.getCode());
        this._markStatus(taskId, 'done');
      });
    });
  }

  _renderTaskInfo() {
    const container = document.getElementById('task-info');
    container.innerHTML = `
      <p class="task-desc">${this.task.description}</p>
      <h4>📌 要求</h4>
      <ul class="requirements">
        ${this.task.requirements.map(r => `<li>${r}</li>`).join('')}
      </ul>
      <div class="knowledge-tags">
        ${this.task.knowledgePoints.map(k => `<span class="knowledge-tag">${k}</span>`).join('')}
      </div>
    `;
  }

  _markStatus(taskId, status) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      data[taskId] = status;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }
}

const app = new App();
app.init();
