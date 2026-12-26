window.MapaArq = window.MapaArq || {};

/**
 * CSS fiel extraído de ui.blood (estética editorial papel y tinta de BloodRAG).
 */
window.MapaArq.UI_PREVIEW_CSS = `
:root {
  --paper: #f6f4ef; --surface: #fcfbf8; --rail: #eeeae1; --rail-hover: #e5e0d4;
  --line: #dad4c8; --line-soft: #e7e2d8; --ink: #1b1917; --ink-soft: #4e4942;
  --muted: #7b746a; --accent: #9b2218; --accent-dark: #7d1a12; --mark: #f6e18b;
  --ok: #265c3b; --warn-bg: #f8f1df; --warn-line: #d6bc81;
  --serif: Georgia, "Iowan Old Style", "Palatino Linotype", Cambria, serif;
  --sans: "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  --mono: "Cascadia Mono", Consolas, "Courier New", monospace;
}
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; }
body {
  font-family: var(--sans); background: var(--paper); color: var(--ink);
  font-size: 14px; line-height: 1.55; -webkit-font-smoothing: antialiased;
}
.app { display: grid; grid-template-columns: 300px 1fr; height: 100vh; overflow: hidden; }
.rail {
  background: var(--rail); border-right: 1px solid var(--line);
  display: flex; flex-direction: column; min-height: 0;
}
.masthead { padding: 20px 20px 14px; border-bottom: 1px solid var(--line); }
.brand-title {
  font-family: var(--serif); font-size: 20px; font-weight: 700;
  letter-spacing: -0.015em; color: var(--ink);
  display: flex; align-items: baseline; justify-content: space-between;
}
.brand-tag { font-family: var(--mono); font-size: 11px; font-weight: 400; color: var(--muted); }
.rail-block { padding: 14px 20px; border-bottom: 1px solid var(--line); }
.rail-label {
  font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em;
  color: var(--muted); margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;
}
.folder-input {
  width: 100%; background: var(--surface); border: 1px solid var(--line); color: var(--ink);
  font-family: var(--mono); font-size: 11.5px; padding: 7px 9px; border-radius: 3px; outline: none;
}
.btn-row { display: flex; gap: 6px; margin-top: 8px; }
button {
  font-family: var(--sans); font-size: 12.5px; font-weight: 500; padding: 6px 11px;
  border-radius: 3px; border: 1px solid var(--line); background: var(--surface);
  color: var(--ink); cursor: pointer; white-space: nowrap;
}
button:hover { background: #fff; border-color: #b9b0a1; }
button.primary { background: var(--ink); border-color: var(--ink); color: var(--surface); }
button.primary:hover { background: #332f2b; }
button.accent { background: var(--accent); border-color: var(--accent); color: #fff; }
button.accent:hover { background: var(--accent-dark); }
button.link-btn {
  background: transparent; border: none; padding: 0; color: var(--ink-soft);
  font-size: 12px; text-decoration: underline; text-underline-offset: 2px;
}
.rail-note { margin-top: 8px; font-size: 12px; color: var(--muted); min-height: 16px; line-height: 1.4; }
.rail-note.ok { color: var(--ok); }
.rail-note.err { color: var(--accent); }
.upload-strip {
  margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line-soft);
  display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--muted);
}
.doc-scroll { flex: 1; overflow-y: auto; padding: 8px 12px 16px; min-height: 0; }
.doc-row {
  display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
  padding: 7px 8px; border-radius: 3px; border-bottom: 1px solid var(--line-soft);
}
.doc-row:hover { background: var(--rail-hover); }
.doc-title { font-size: 12.5px; color: var(--ink); word-break: break-word; line-height: 1.35; }
.doc-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.doc-pages { font-family: var(--mono); font-size: 11px; color: var(--muted); }
.doc-del { background: transparent; border: none; color: var(--muted); padding: 0 4px; font-size: 14px; opacity: 0.65; }
.doc-del:hover { color: var(--accent); background: transparent; opacity: 1; }
.rail-foot {
  padding: 10px 20px; border-top: 1px solid var(--line); display: flex;
  align-items: center; justify-content: space-between; font-family: var(--mono); font-size: 11px; color: var(--muted);
}
.desk { overflow-y: auto; padding: 36px 40px 64px; background: var(--paper); }
.desk-inner { max-width: 760px; margin: 0 auto; }
.search-form {
  display: flex; align-items: stretch; background: var(--surface);
  border: 1px solid #c9c1b4; border-radius: 4px;
}
.search-form:focus-within { border-color: var(--ink); }
.search-input {
  flex: 1; border: none; background: transparent; padding: 13px 16px;
  font-family: var(--serif); font-size: 17px; color: var(--ink); outline: none;
}
.search-input::placeholder { color: #9a9286; font-style: italic; }
.search-submit {
  border: none; border-left: 1px solid var(--line); border-radius: 0 3px 3px 0;
  background: var(--surface); color: var(--ink); padding: 0 20px; font-size: 13px; font-weight: 600;
}
.search-submit:hover { background: var(--ink); color: var(--surface); }
.toolbar {
  margin-top: 12px; display: flex; flex-wrap: wrap; align-items: center;
  justify-content: space-between; gap: 10px; padding-bottom: 14px; border-bottom: 1px solid var(--line);
}
.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 3px; overflow: hidden; background: var(--rail); }
.seg button { border: none; border-radius: 0; background: transparent; color: var(--ink-soft); padding: 5px 12px; font-size: 12px; }
.seg button.active { background: var(--surface); color: var(--ink); font-weight: 600; box-shadow: inset 0 -2px 0 var(--accent); }
.llm-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--ink-soft); }
.led { width: 7px; height: 7px; border-radius: 50%; background: #b5ada0; display: inline-block; }
.led.on { background: var(--ok); }
.led.busy { background: #c4881a; }
.llm-settings {
  margin-top: 10px; padding: 10px 12px; background: var(--rail);
  border: 1px solid var(--line); border-radius: 3px; display: none;
  gap: 8px; grid-template-columns: 1.2fr 1fr auto; align-items: center;
}
.llm-settings.open { display: grid; }
.llm-settings input {
  background: var(--surface); border: 1px solid var(--line); color: var(--ink);
  font-family: var(--mono); font-size: 12px; padding: 6px 8px; border-radius: 3px;
}
.llm-note { margin-top: 8px; font-size: 12px; color: var(--muted); display: none; }
.library-zone { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.llm-note.show { display: block; }
.llm-note.ok { color: var(--ok); }
.llm-note.err { color: var(--accent); }
.synthesis {
  margin-top: 24px; padding: 18px 20px; background: var(--surface);
  border: 1px solid var(--line); border-left: 3px solid var(--accent); border-radius: 2px;
}
.synthesis-head {
  font-size: 11px; font-family: var(--mono); text-transform: uppercase; letter-spacing: 0.05em;
  color: var(--accent); margin-bottom: 10px; display: flex; justify-content: space-between;
}
.synthesis-body { font-family: var(--serif); font-size: 16px; line-height: 1.65; color: var(--ink); white-space: pre-wrap; }
.notice {
  margin-top: 18px; padding: 11px 14px; background: var(--warn-bg);
  border: 1px solid var(--warn-line); border-radius: 3px; font-size: 13px; color: #5c4314;
}
.results-bar {
  margin-top: 26px; margin-bottom: 8px; display: flex; align-items: baseline;
  justify-content: space-between; font-size: 12px; color: var(--muted);
}
.timing { font-family: var(--mono); font-size: 11.5px; color: var(--muted); }
.excerpt { padding: 16px 0; border-top: 1px solid var(--line); }
.excerpt-meta { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 6px; }
.excerpt-doc { font-size: 13px; font-weight: 600; color: var(--ink); }
.excerpt-ref { font-family: var(--mono); font-size: 11.5px; color: var(--muted); flex-shrink: 0; }
.excerpt-text { font-size: 14px; line-height: 1.6; color: var(--ink-soft); }
mark { background: var(--mark); color: var(--ink); padding: 0 2px; border-radius: 2px; }
.blank-state { margin-top: 52px; color: var(--muted); max-width: 500px; }
.blank-state h3 { font-family: var(--serif); font-size: 22px; font-weight: 400; color: var(--ink); margin: 0 0 8px; }
.blank-state p { margin: 0 0 10px; font-size: 14px; line-height: 1.6; }
.kbd {
  font-family: var(--mono); font-size: 11px; padding: 1px 5px;
  border: 1px solid var(--line); border-radius: 3px; background: var(--surface); color: var(--ink-soft);
}
`;
