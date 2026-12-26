window.MapaArq = window.MapaArq || {};

/**
 * Clon HTML fiel de la interfaz real de BloodRAG (ui.blood) + mapa de colores por bloque.
 */
window.MapaArq.UI_PREVIEW_HTML = `
<div class="app">
  <aside class="rail" id="dropRail">
    <div class="masthead" data-flow="arranque-bat" data-ui-hint="Arranque local: iniciar_bloodrag.bat → bloodrag.exe">
      <div class="brand-title">
        <span>BloodRAG</span>
        <span class="brand-tag">SQLite · FTS5</span>
      </div>
    </div>

    <div class="rail-block" id="folderZone">
      <div class="rail-label"><span>Carpeta de documentos</span></div>
      <input type="text" class="folder-input" id="dirInput" data-flow-enter="elegir-carpeta" value="C:\\Users\\HP\\Desktop\\Diseño de Sistemas" placeholder="C:\\ruta\\a\\tus\\pdfs">
      <div class="btn-row">
        <button type="button" class="primary" id="pickDirBtn" style="flex:1" data-flow="elegir-carpeta" data-ui-hint="POST /api/pick-dir → /api/index-dir">Elegir carpeta</button>
        <button type="button" id="indexDirBtn" data-flow="elegir-carpeta" data-ui-hint="Re-escanear cambios en la carpeta">Actualizar</button>
      </div>
      <div class="rail-note ok" id="dirStatus">10 indexados · 0 sin cambios</div>
      <div class="upload-strip" id="uploadZone">
        <span>O arrastra PDF / TXT / MD aquí</span>
        <button type="button" class="link-btn" id="pickFilesBtn" data-flow="subir-archivo" data-ui-hint="POST /api/upload (≤32 MiB)">Subir</button>
      </div>
      <div class="rail-note" id="uploadStatus" style="display:none"></div>
    </div>

    <div class="library-zone" id="libraryZone">
      <div class="rail-block" style="padding:10px 20px;border-bottom:none">
        <div class="rail-label" style="margin:0">
          <span>Indexados</span>
          <span id="docCount" style="font-family:var(--mono);font-weight:400">10</span>
        </div>
      </div>
      <div class="doc-scroll" id="docList">
        <div class="doc-row">
          <div class="doc-title">Unidad 1.3 - Arquitectura.pdf</div>
          <div class="doc-right">
            <span class="doc-pages">34 p.</span>
            <button type="button" class="doc-del" data-flow="gestionar-docs" data-ui-hint="DELETE /api/docs/1">&times;</button>
          </div>
        </div>
        <div class="doc-row">
          <div class="doc-title">Unidad 2 - Requerimientos.pdf</div>
          <div class="doc-right">
            <span class="doc-pages">42 p.</span>
            <button type="button" class="doc-del" data-flow="gestionar-docs" data-ui-hint="DELETE /api/docs/2">&times;</button>
          </div>
        </div>
        <div class="doc-row">
          <div class="doc-title">Patrones_de_Diseno_GRASP.pdf</div>
          <div class="doc-right">
            <span class="doc-pages">28 p.</span>
            <button type="button" class="doc-del" data-flow="gestionar-docs" data-ui-hint="DELETE /api/docs/3">&times;</button>
          </div>
        </div>
        <div class="doc-row">
          <div class="doc-title">INTEGRANTES_TP_DISEÑO.txt</div>
          <div class="doc-right">
            <span class="doc-pages">1 p.</span>
            <button type="button" class="doc-del" data-flow="gestionar-docs" data-ui-hint="DELETE /api/docs/4">&times;</button>
          </div>
        </div>
      </div>
      <div class="rail-foot">
        <span id="chunkStats">268 fragmentos</span>
        <button type="button" class="link-btn" id="clearAllBtn" data-flow="gestionar-docs" data-ui-hint="DELETE /api/docs (vaciar índice)">Vaciar índice</button>
      </div>
    </div>
  </aside>

  <main class="desk">
    <div class="desk-inner">
      <form id="askForm" class="search-form" data-flow="buscar-directo">
        <input type="text" class="search-input" id="questionInput" placeholder="Buscar un concepto o hacer una pregunta sobre tus archivos..." autocomplete="off">
        <button type="submit" class="search-submit" id="askBtn" data-flow="buscar-directo" data-ui-hint="POST /api/ask (FTS5 / IA local)">Buscar</button>
      </form>

      <div id="aiToolbarZone">
        <div class="toolbar">
          <div class="seg" role="tablist">
            <button type="button" id="modeDirectBtn" class="active" data-ui-preset="mode-direct">Búsqueda directa</button>
            <button type="button" id="modeAiBtn" data-ui-preset="mode-ai">Con IA local</button>
          </div>

          <div class="llm-controls" id="llmBar" style="display:none">
            <span class="led" id="llmLed"></span>
            <span id="llmLabel" style="font-family:var(--mono);font-size:11.5px">apagada</span>
            <button type="button" class="accent" id="startLlmBtn" data-flow="encender-ia" data-ui-hint="POST /api/ollama/start (Qwen 1.5B)">Encender IA</button>
            <button type="button" id="stopLlmBtn" style="display:none" data-flow="apagar-ia" data-ui-hint="POST /api/ollama/stop (libera RAM)">Apagar</button>
            <button type="button" class="link-btn" id="toggleSettingsBtn" data-ui-toggle="#llmSettings">Ajustes</button>
          </div>
        </div>

        <div class="llm-settings" id="llmSettings">
          <input type="text" id="llmUrl" value="http://127.0.0.1:8081" placeholder="URL servidor local">
          <input type="text" id="llmModel" value="qwen2.5-1.5b" placeholder="Modelo">
          <button type="button" id="probeLlmBtn" data-flow="encender-ia" data-ui-hint="GET /api/ollama/models (comprobar IA)">Comprobar</button>
        </div>
        <div class="llm-note" id="llmNote"></div>
      </div>

      <div id="answerContainer"></div>
      <div id="resultsContainer">
        <div class="blank-state">
          <h3>Tu biblioteca local, sin salir de tu PC.</h3>
          <p>Elige una carpeta con PDFs o notas a la izquierda. Las búsquedas corren en milisegundos sobre SQLite local; si activas <strong>Con IA local</strong>, el modelo Qwen 1.5B redacta respuestas citando archivo y página sin usar internet.</p>
          <p style="font-size:12.5px">Probá escribir arriba y pulsar <span class="kbd">Enter</span> o <strong>Buscar</strong>, o simular una <button type="button" class="link-btn" data-flow="pregunta-general" data-ui-hint="Fallback vista general (overview)">pregunta amplia («¿de qué trata?»)</button>.</p>
        </div>
      </div>
    </div>
  </main>
</div>
`;

/**
 * Mapeo visual: qué sección de la UI habla con qué bloque de data/blocks.js (hereda su color exacto).
 */
window.MapaArq.UI_PREVIEW_REGIONS = [
  { sel: '.masthead', blockId: 'arranque-cli', tag: 'Arranque · bloodrag.exe' },
  { sel: '#folderZone', blockId: 'selector-win', extraBlocks: ['carpeta-pdfs', 'extractor-pdf'], tag: 'Puente Windows · Carpeta PDFs' },
  { sel: '#uploadZone', blockId: 'extractor-pdf', extraBlocks: ['servidor-http'], tag: 'Extractor PDF Unicode' },
  { sel: '#libraryZone', blockId: 'sqlite-db', extraBlocks: ['motor-store'], tag: 'Base SQLite + FTS5' },
  { sel: '#askForm', blockId: 'servidor-http', extraBlocks: ['motor-store'], tag: 'Servidor API REST (/api/ask)' },
  { sel: '#aiToolbarZone', blockId: 'cliente-llm', extraBlocks: ['motor-ia'], tag: 'Puente IA Local (:8081)' },
  { sel: '#answerContainer', blockId: 'motor-ia', tag: 'IA Local (Qwen 1.5B)' },
  { sel: '#resultsContainer', blockId: 'motor-store', extraBlocks: ['sqlite-db'], tag: 'Motor de Índice (FTS5)' }
];
