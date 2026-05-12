import taaAgent from './taa-agent.js';

class Report {
  constructor() {
    this.overlay = document.getElementById('report-overlay');
    this.content = document.getElementById('report-content');
    this.confirmOverlay = document.getElementById('confirm-overlay');
    this._reportData = null;
  }

  showConfirm(onConfirm) {
    this.confirmOverlay.classList.remove('hidden');
    document.getElementById('confirm-yes').onclick = () => {
      this.confirmOverlay.classList.add('hidden');
      onConfirm();
    };
    document.getElementById('confirm-no').onclick = () => {
      this.confirmOverlay.classList.add('hidden');
    };
  }

  showLoading() {
    this.overlay.classList.remove('hidden');
    this.content.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div><p style="text-align:center;color:var(--text-secondary);margin-top:12px">正在生成学习报告...</p>';
  }

  show(report) {
    // Handle raw response (API returned non-JSON text)
    if (report.raw) {
      this.content.innerHTML = `
        <h2 style="color:var(--accent-light);margin-bottom:16px">📊 学习报告</h2>
        ${this._studentMetaHtml()}
        <div class="report-section">
          <p style="font-size:14px;line-height:1.7">${this._escapeHtml(report.summary)}</p>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:16px">
          ${this._actionButtons()}
        </div>
      `;
      this._bindActions();
      return;
    }

    this._reportData = report;

    const assessments = (report.knowledgeAssessments || []).map(a => `
      <div class="knowledge-item">
        <span>${a.point}</span>
        <span class="knowledge-badge ${a.level || 'partial'}">${this._levelLabel(a.level)}</span>
      </div>
    `).join('');

    this.content.innerHTML = `
      <div id="report-printable">
        <h2 style="color:var(--accent-light);margin-bottom:4px">📊 学习报告</h2>
        ${this._studentMetaHtml()}

        <div class="report-section">
          <h3>知识点掌握情况</h3>
          ${assessments || '<p style="font-size:13px;color:var(--text-secondary)">暂无评估数据</p>'}
        </div>

        <div class="report-section">
          <h3>✨ 代码亮点</h3>
          <p style="font-size:13px;line-height:1.6">${report.highlights || '代码整体完成度较好。'}</p>
        </div>

        <div class="report-section">
          <h3>🎯 薄弱环节</h3>
          <p style="font-size:13px;line-height:1.6">${report.weaknesses || '部分知识点还需加强。'}</p>
        </div>

        <div class="report-section">
          <h3>💡 改进建议</h3>
          <p style="font-size:13px;line-height:1.6">${report.suggestions || '继续练习，加强理解。'}</p>
        </div>

        <div class="report-section">
          <h3>📝 总结</h3>
          <p style="font-size:14px;line-height:1.7;color:var(--accent-light)">${report.summary || '任务完成，继续加油！'}</p>
        </div>
      </div>

      <div style="display:flex;gap:8px;justify-content:center;margin-top:16px">
        ${this._actionButtons()}
      </div>
    `;

    this._bindActions();
  }

  async generate(code) {
    this.showLoading();
    try {
      const report = await taaAgent.generateReport(code);
      this.show(report);
    } catch (e) {
      this.content.innerHTML = '<p style="color:var(--error);text-align:center">生成报告失败，请重试。</p>';
    }
  }

  _studentMetaHtml() {
    const name = localStorage.getItem('taa_username') || '未知';
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return `
      <div class="report-meta">
        <span>👤 学生：${name}</span>
        <span>📅 日期：${dateStr} ${timeStr}</span>
      </div>
    `;
  }

  _actionButtons() {
    return `
      <button id="btn-export-pdf"
              style="background:var(--accent);color:white;border:none;border-radius:4px;padding:8px 16px;cursor:pointer;font-size:13px">
        📄 导出 PDF
      </button>
      <button id="btn-copy-report"
              style="background:var(--bg-tertiary);color:var(--text-primary);border:1px solid var(--border);border-radius:4px;padding:8px 16px;cursor:pointer;font-size:13px">
        📋 复制报告
      </button>
      <button id="btn-close-report"
              style="background:var(--bg-primary);color:var(--text-secondary);border:1px solid var(--border);border-radius:4px;padding:8px 16px;cursor:pointer;font-size:13px">
        关闭
      </button>
    `;
  }

  _bindActions() {
    document.getElementById('btn-export-pdf').addEventListener('click', () => this._exportPDF());
    document.getElementById('btn-copy-report').addEventListener('click', () => this._copyReport());
    document.getElementById('btn-close-report').addEventListener('click', () => {
      this.overlay.classList.add('hidden');
    });
  }

  _levelLabel(level) {
    const map = { mastered: '已掌握', partial: '部分掌握', weak: '需加强' };
    return map[level] || '部分掌握';
  }

  _buildPlainText(report) {
    const r = report || this._reportData || {};
    const name = localStorage.getItem('taa_username') || '未知';
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    let text = `学习报告\n`;
    text += `学生：${name}    日期：${dateStr}\n\n`;
    text += '【知识点掌握情况】\n';
    (r.knowledgeAssessments || []).forEach(a => {
      text += `  - ${a.point}: ${this._levelLabel(a.level)}\n`;
    });
    text += '\n【代码亮点】\n' + (r.highlights || '');
    text += '\n\n【薄弱环节】\n' + (r.weaknesses || '');
    text += '\n\n【改进建议】\n' + (r.suggestions || '');
    text += '\n\n【总结】\n' + (r.summary || '');
    return text;
  }

  _exportPDF() {
    const printable = document.getElementById('report-printable');
    if (!printable) return;

    // Clone report content into a temp full-page container
    const clone = printable.cloneNode(true);
    clone.id = 'print-clone';
    clone.style.cssText = `
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      background: white;
      color: black;
      padding: 32px 40px;
      font-family: 'Microsoft YaHei', 'SimHei', sans-serif;
      font-size: 14px;
      line-height: 1.8;
      z-index: 99999;
      box-sizing: border-box;
    `;

    // Style overrides for print clone
    clone.querySelectorAll('h2').forEach(el => {
      el.style.color = '#1a1a1a';
      el.style.fontSize = '22px';
      el.style.marginBottom = '8px';
    });
    clone.querySelectorAll('h3').forEach(el => {
      el.style.color = '#0e639c';
      el.style.fontSize = '16px';
      el.style.marginBottom = '6px';
      el.style.borderBottom = '1px solid #ddd';
      el.style.paddingBottom = '4px';
    });
    clone.querySelectorAll('.knowledge-badge').forEach(el => {
      el.style.padding = '2px 10px';
      el.style.borderRadius = '10px';
      el.style.fontSize = '12px';
      el.style.fontWeight = '600';
      if (el.classList.contains('mastered')) {
        el.style.background = '#e6ffe6';
        el.style.color = '#2d8a2d';
      } else if (el.classList.contains('partial')) {
        el.style.background = '#fff8e6';
        el.style.color = '#8a6d2d';
      } else {
        el.style.background = '#ffe6e6';
        el.style.color = '#8a2d2d';
      }
    });
    clone.querySelectorAll('.report-meta').forEach(el => {
      el.style.marginBottom = '16px';
      el.style.fontSize = '13px';
      el.style.color = '#555';
    });
    clone.querySelectorAll('.knowledge-item').forEach(el => {
      el.style.padding = '4px 0';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.gap = '10px';
    });
    clone.querySelectorAll('.report-section').forEach(el => {
      el.style.marginBottom = '16px';
    });

    // Hide body contents and append clone
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = 'visible';
    Array.from(document.body.children).forEach(c => {
      if (c !== clone) c.style.display = 'none';
    });
    document.body.appendChild(clone);

    window.print();

    // Restore
    clone.remove();
    Array.from(document.body.children).forEach(c => {
      c.style.display = '';
    });
    document.body.style.overflow = origOverflow;
  }

  _copyReport() {
    const text = this._buildPlainText();
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('btn-copy-report');
      if (btn) {
        const orig = btn.textContent;
        btn.textContent = '✅ 已复制';
        setTimeout(() => { btn.textContent = orig; }, 2000);
      }
    }).catch(() => {
      alert('复制失败，请手动选择文字复制');
    });
  }

  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export default Report;
