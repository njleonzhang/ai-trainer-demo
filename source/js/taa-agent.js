import CONFIG from './config.js';

class TaaAgent {
  constructor() {
    this.conversationHistory = [];
    this.hintHistory = [];
  }

  _buildMessages(code, userMessage, mode) {
    const systemPrompt = CONFIG.TAA_SYSTEM_PROMPT;

    const messages = [{ role: 'system', content: systemPrompt }];

    if (mode === 'hint') {
      messages.push({
        role: 'user',
        content: `学生当前代码：\n\`\`\`c\n${code || '(空)'}\n\`\`\`\n\n之前的提示：${JSON.stringify(this.hintHistory.slice(-3))}\n\n请基于当前代码和当前阶段，给出1-2条引导性提示。`
      });
    } else if (mode === 'chat') {
      // Override system prompt for chat to prevent JSON output
      messages[0].content = systemPrompt + '\n\n【重要】对话模式下请用纯文本自然语言回复，禁止使用JSON格式。';
      this.conversationHistory.slice(-6).forEach(m => messages.push(m));
      messages.push({
        role: 'user',
        content: `学生当前代码：\n\`\`\`c\n${code || '(空)'}\n\`\`\`\n\n学生提问：${userMessage}`
      });
    } else if (mode === 'report') {
      messages.push({
        role: 'user',
        content: `学生完成了实训任务。\n\n完整代码：\n\`\`\`c\n${code}\n\`\`\`\n\n对话历史：${JSON.stringify(this.conversationHistory)}\n\n提示历史：${JSON.stringify(this.hintHistory)}\n\n请生成学习报告。`
      });
    }

    return messages;
  }

  async requestHint(code) {
    if (CONFIG.DEMO_MODE) {
      const { getDemoHint } = await import('./demo-data.js');
      const hint = getDemoHint(code);
      if (hint) this.hintHistory.push(hint);
      return hint;
    }
    return this._callAPI('hint', code, null);
  }

  async sendMessage(code, userMessage) {
    this.conversationHistory.push({ role: 'user', content: userMessage });

    if (CONFIG.DEMO_MODE) {
      const { getDemoChatReply } = await import('./demo-data.js');
      const reply = getDemoChatReply(userMessage);
      this.conversationHistory.push({ role: 'assistant', content: reply });
      return reply;
    }

    const reply = await this._callAPI('chat', code, userMessage);
    if (reply) {
      this.conversationHistory.push({ role: 'assistant', content: reply });
    }
    return reply;
  }

  async generateReport(code) {
    if (CONFIG.DEMO_MODE) {
      const { getDemoReport } = await import('./demo-data.js');
      return getDemoReport(code);
    }
    return this._callAPI('report', code, null);
  }

  async _callAPI(mode, code, userMessage) {
    const messages = this._buildMessages(code, userMessage, mode);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CONFIG.API_TIMEOUT_MS);

    try {
      const response = await fetch(CONFIG.DEEPSEEK_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${CONFIG.DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: CONFIG.DEEPSEEK_MODEL,
          messages: messages,
          temperature: 0.7,
          max_tokens: mode === 'report' ? 2000 : 500
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;

      if (mode === 'hint') {
        try {
          const parsed = JSON.parse(content);
          if (parsed.type === 'hint') {
            this.hintHistory.push(parsed);
            return parsed;
          }
        } catch {
          return { type: 'hint', category: '鼓励', message: content, line: null };
        }
      }

      if (mode === 'report') {
        try {
          return JSON.parse(content);
        } catch {
          // Try stripping markdown code fences
          const stripped = content.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '');
          try {
            return JSON.parse(stripped);
          } catch {
            return { type: 'report', summary: content, raw: true };
          }
        }
      }

      return content;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
}

const taaAgent = new TaaAgent();
export default taaAgent;
