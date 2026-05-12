class Editor {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.view = null;
    this._changeCallbacks = [];
  }

  async init(initialCode) {
    const { EditorView, basicSetup } = await import('https://esm.sh/codemirror@6.0.1');
    const { cpp } = await import('https://esm.sh/@codemirror/lang-cpp@6.0.2');
    const { oneDark } = await import('https://esm.sh/@codemirror/theme-one-dark@6.1.2');

    this.view = new EditorView({
      doc: initialCode || '// 开始编写你的 C 代码...\n',
      extensions: [
        basicSetup,
        cpp(),
        oneDark,
        EditorView.updateListener.of(update => {
          if (update.docChanged) {
            this._changeCallbacks.forEach(cb => cb(update));
          }
        })
      ],
      parent: this.container
    });
  }

  getCode() {
    return this.view ? this.view.state.doc.toString() : '';
  }

  onChange(callback) {
    this._changeCallbacks.push(callback);
  }
}

export default Editor;
