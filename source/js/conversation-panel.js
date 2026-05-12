import CONFIG from './config.js';
import taaAgent from './taa-agent.js';

class ConversationPanel {
  constructor(getCodeFn) {
    this.container = document.getElementById('conv-messages');
    this.inputEl = document.getElementById('conv-input');
    this.sendBtn = document.getElementById('conv-send-btn');
    this.getCode = getCodeFn;

    this.lastHint = null;
    this.lastHintTime = 0;
    this.debounceTimer = null;
    this.isHintLoading = false;

    this.sendBtn.addEventListener('click', () => this._sendChat());
    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._sendChat();
    });
  }

  // ---- Hints (auto-triggered) ----

  triggerHint(code) {
    const now = Date.now();
    if (now - this.lastHintTime < CONFIG.HINT_MIN_INTERVAL_MS) return;
    if (this.isHintLoading) return;
    if (!code || code.trim().length < 10) return;

    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(async () => {
      this.isHintLoading = true;
      try {
        const hint = await taaAgent.requestHint(code);
        this._addHint(hint);
        this.isHintLoading = false;
      } catch (e) {
        this.isHintLoading = false;
      }
    }, CONFIG.HINT_DEBOUNCE_MS);
  }

  _addHint(hint) {
    if (!hint) return;
    if (this.lastHint && this._similarity(hint.message, this.lastHint.message) > 0.8) return;

    this.lastHint = hint;
    this.lastHintTime = Date.now();

    const messageDiv = document.createElement('div');
    messageDiv.className = 'conv-message taa';

    const catClass = hint.category || 'encourage';
    messageDiv.innerHTML = `
      <div class="msg-sender">💡 TAA 提示 · ${this._categoryLabel(hint.category)}</div>
      <div class="conv-hint ${catClass}">${this._escapeHtml(hint.message)}</div>
    `;
    this.container.appendChild(messageDiv);
    this.container.scrollTop = this.container.scrollHeight;
  }

  // ---- Chat ----

  async _sendChat() {
    const message = this.inputEl.value.trim();
    if (!message) return;

    this.inputEl.value = '';
    this._addMessage('user', message);

    const loadingId = this._showLoading();

    try {
      const code = this.getCode();
      const reply = await taaAgent.sendMessage(code, message);
      this._removeLoading(loadingId);
      this._addMessage('taa', reply);
    } catch (e) {
      this._removeLoading(loadingId);
      this._addMessage('taa', '抱歉，我暂时无法响应。请稍后重试。');
    }
  }

  _addMessage(role, content) {
    const div = document.createElement('div');
    div.className = `conv-message ${role}`;
    const formatted = this._formatContent(content);
    div.innerHTML = `
      <div class="msg-sender">${role === 'user' ? '👤 你' : '🤖 TAA'}</div>
      <div>${formatted}</div>
    `;
    this.container.appendChild(div);
    this.container.scrollTop = this.container.scrollHeight;
  }

  _showLoading() {
    const id = 'loading-' + Date.now();
    const div = document.createElement('div');
    div.className = 'conv-message taa';
    div.id = id;
    div.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    this.container.appendChild(div);
    this.container.scrollTop = this.container.scrollHeight;
    return id;
  }

  _removeLoading(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  // ---- Helpers ----

  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  _formatContent(text) {
    if (!text) return '';
    let cleaned = text.trim();
    if ((cleaned.startsWith('{') && cleaned.endsWith('}')) ||
        (cleaned.startsWith('```json') && cleaned.includes('```'))) {
      const jsonMatch = cleaned.match(/```(?:json)?\s*\n?([\s\S]*?)```/);
      if (jsonMatch) cleaned = jsonMatch[1].trim();
      try {
        const parsed = JSON.parse(cleaned);
        if (parsed.message) cleaned = parsed.message;
        else if (parsed.reply) cleaned = parsed.reply;
        else if (parsed.content) cleaned = parsed.content;
        else cleaned = text;
      } catch { cleaned = text; }
    }
    return this._escapeHtml(cleaned).replace(/\n/g, '<br>');
  }

  _similarity(a, b) {
    if (!a || !b) return 0;
    const setA = new Set(a.split(''));
    const setB = new Set(b.split(''));
    const intersection = [...setA].filter(w => setB.has(w)).length;
    return intersection / Math.max(setA.size, setB.size);
  }

  _categoryLabel(cat) {
    const map = { '语法': '🔴', '逻辑': '🟡', '风格': '🔵', '鼓励': '🟢' };
    return map[cat] || '';
  }
}

export default ConversationPanel;
