window.MapaArq = window.MapaArq || {};

/**
 * Estados visuales sincronizados entre el clon real de BloodRAG y cada camino de data/flows.js.
 */
(function (ns) {
  const EXCERPTS_FTS = `
    <div class="results-bar"><span>3 fragmentos encontrados</span><span class="timing">SQLite FTS5 · 2.08 ms</span></div>
    <article class="excerpt">
      <div class="excerpt-meta"><span class="excerpt-doc">Unidad 1.3 - Arquitectura.pdf</span><span class="excerpt-ref">pág. 10 · frag. 1</span></div>
      <div class="excerpt-text">La <mark>arquitectura</mark> de software define la estructura fundamental del <mark>sistema</mark>, sus componentes principales y los <mark>patrones</mark> de comunicación entre capas.</div>
    </article>
    <article class="excerpt">
      <div class="excerpt-meta"><span class="excerpt-doc">Patrones_de_Diseno_GRASP.pdf</span><span class="excerpt-ref">pág. 4 · frag. 2</span></div>
      <div class="excerpt-text">Aplicar <mark>patrones</mark> de bajo acoplamiento y alta cohesión mantiene el <mark>sistema</mark> fácil de evolucionar y probar en aislamiento.</div>
    </article>`;

  const AI_SYNTHESIS = `
    <section class="synthesis">
      <div class="synthesis-head"><span>Respuesta local · qwen2.5-1.5b</span><span>17.2 s · offline</span></div>
      <div class="synthesis-body">Según tus apuntes, la arquitectura de software establece la estructura central del sistema, sus módulos y cómo se comunican entre sí [Unidad 1.3 - Arquitectura.pdf, pág. 10]. Además, recomienda mantener bajo acoplamiento y alta cohesión mediante patrones GRASP [Patrones_de_Diseno_GRASP.pdf, pág. 4].</div>
    </section>`;

  const OVERVIEW_SYNTHESIS = `
    <section class="synthesis">
      <div class="synthesis-head"><span>Resumen general · qwen2.5-1.5b</span><span>used_overview: true</span></div>
      <div class="synthesis-body">La carpeta indexada corresponde a material de la materia Diseño de Sistemas: abarca arquitectura de software [Unidad 1.3 - Arquitectura.pdf, pág. 1], ingeniería de requerimientos [Unidad 2 - Requerimientos.pdf, pág. 1] y patrones GRASP [Patrones_de_Diseno_GRASP.pdf, pág. 1].</div>
    </section>`;

  const AI_ON = [
    { sel: '#modeDirectBtn', removeClass: 'active' },
    { sel: '#modeAiBtn', addClass: 'active' },
    { sel: '#llmBar', show: 'flex' },
    { sel: '#llmLed', removeClass: 'busy', addClass: 'on' },
    { sel: '#llmLabel', text: 'qwen2.5-1.5b' },
    { sel: '#startLlmBtn', hide: true },
    { sel: '#stopLlmBtn', show: 'inline-block' },
    { sel: '#askBtn', text: 'Preguntar', attr: { 'data-flow': 'preguntar-ia' } },
    { sel: '#askForm', attr: { 'data-flow': 'preguntar-ia' } }
  ];

  ns.UI_PREVIEW = {
    blockId: 'interfaz-web',
    title: 'BloodRAG — Archivo local',
    url: 'http://127.0.0.1:8080',
    viewportWidth: 960,
    idleHint: 'Esta es la UI real de BloodRAG. Escribí una consulta o tocá cualquier botón resaltado para recorrer su flujo.',
    presets: {
      'mode-direct': {
        patches: [
          { sel: '#modeDirectBtn', addClass: 'active' }, { sel: '#modeAiBtn', removeClass: 'active' },
          { sel: '#llmBar', hide: true }, { sel: '#llmNote', removeClass: 'show' },
          { sel: '#askBtn', text: 'Buscar', attr: { 'data-flow': 'buscar-directo' } },
          { sel: '#askForm', attr: { 'data-flow': 'buscar-directo' } }
        ]
      },
      'mode-ai': {
        patches: [
          { sel: '#modeDirectBtn', removeClass: 'active' }, { sel: '#modeAiBtn', addClass: 'active' },
          { sel: '#llmBar', show: 'flex' },
          { sel: '#askBtn', text: 'Preguntar', attr: { 'data-flow': 'preguntar-ia' } },
          { sel: '#askForm', attr: { 'data-flow': 'preguntar-ia' } }
        ]
      }
    },
    flowStates: {
      'elegir-carpeta': {
        steps: [
          { status: 'Usuario pulsa "Elegir carpeta" → POST /api/pick-dir abre el diálogo nativo de Windows.',
            patches: [{ sel: '#dirStatus', text: 'Abriendo selector de carpetas...', removeClass: 'ok err' }],
            zones: [{ sel: '#pickDirBtn', label: '1 · Puente Windows', blockId: 'selector-win' }] },
          { status: 'Ruta elegida → POST /api/index-dir escanea archivos y verifica hashes BLAKE3.',
            patches: [{ sel: '#dirInput', value: 'C:\\Users\\HP\\Desktop\\Diseño de Sistemas' }, { sel: '#dirStatus', text: 'Leyendo 10 archivos y verificando BLAKE3...', removeClass: 'ok err' }],
            zones: [{ sel: '#folderZone', label: '2 · Carpeta de Documentos', blockId: 'carpeta-pdfs' }] },
          { status: 'pdf_extract.blood decodifica /ToUnicode página por página (268 páginas).',
            patches: [{ sel: '#dirStatus', text: 'Extrayendo texto PDF Unicode (268 págs.)...', removeClass: 'ok err' }],
            zones: [{ sel: '#dirStatus', label: '3 · Extractor PDF Unicode', blockId: 'extractor-pdf' }] },
          { status: 'SQLite FTS5 actualizado en 1.24 s → la barra lateral pinta los documentos indexados.',
            patches: [{ sel: '#dirStatus', text: '10 indexados · 0 sin cambios (1.24 s)', addClass: 'ok' }, { sel: '#docCount', text: '10' }, { sel: '#chunkStats', text: '268 fragmentos' }],
            zones: [{ sel: '#libraryZone', label: '4 · Base SQLite + FTS5', blockId: 'sqlite-db' }] }
        ]
      },
      'subir-archivo': {
        steps: [
          { status: 'Usuario elige o arrastra Contrato.pdf → POST /api/upload?name=Contrato.pdf.',
            patches: [{ sel: '#uploadStatus', show: 'block', text: 'Subiendo (1/1): Contrato_Servicios.pdf...' }],
            zones: [{ sel: '#uploadZone', label: '1 · Subida binaria' }] },
          { status: 'Servidor calcula BLAKE3 y extrae las 12 páginas del PDF en memoria.',
            patches: [{ sel: '#uploadStatus', show: 'block', text: 'Extrayendo 12 páginas y troceando en chunks...' }],
            zones: [{ sel: '#uploadStatus', label: '2 · Procesando PDF', tone: 'ai' }] },
          { status: 'Documento agregado a SQLite → aparece al instante en la biblioteca lateral.',
            patches: [
              { sel: '#uploadStatus', show: 'block', text: '1 agregados · 0 sin cambios', addClass: 'ok' },
              { sel: '#docCount', text: '11' }, { sel: '#chunkStats', text: '283 fragmentos' },
              { sel: '#docList', html: '<div class="doc-row" style="background:#e7f3eb"><div class="doc-title"><strong>Contrato_Servicios.pdf</strong></div><div class="doc-right"><span class="doc-pages">12 p.</span></div></div><div class="doc-row"><div class="doc-title">Unidad 1.3 - Arquitectura.pdf</div><div class="doc-right"><span class="doc-pages">34 p.</span></div></div><div class="doc-row"><div class="doc-title">Unidad 2 - Requerimientos.pdf</div><div class="doc-right"><span class="doc-pages">42 p.</span></div></div>' }
            ],
            zones: [{ sel: '#docList', label: '3 · Agregado al índice', tone: 'ok' }] }
        ]
      },
      'buscar-directo': {
        defaultInput: 'arquitectura patrones sistema',
        steps: [
          { status: 'Usuario escribe su búsqueda y pulsa Buscar → POST /api/ask (use_ollama: false).',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#askBtn', text: 'Buscando...' }],
            zones: [{ sel: '#askForm', label: '1 · Servidor API REST', blockId: 'servidor-http' }] },
          { status: 'SQLite FTS5 ejecuta MATCH por prefijo y rankea los mejores fragmentos en milisegundos.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#resultsContainer', html: '<div class="results-bar"><span>Consultando índice invertido chunks_fts...</span><span class="timing">SQLite local</span></div>' }],
            zones: [{ sel: '#resultsContainer', label: '2 · Motor FTS5 + SQLite', blockId: 'motor-store' }] },
          { status: 'La UI pinta los fragmentos con archivo, página y palabras resaltadas en amarillo.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#resultsContainer', html: EXCERPTS_FTS }],
            zones: [{ sel: '#resultsContainer', label: '3 · Resultados en 2.08 ms', blockId: 'sqlite-db' }] }
        ]
      },
      'preguntar-ia': {
        defaultInput: '¿Qué es la arquitectura de software?',
        basePatches: AI_ON,
        steps: [
          { status: 'En modo "Con IA local", la UI envía POST /api/ask con use_ollama: true.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#askBtn', text: 'Pensando...' }, { sel: '#resultsContainer', html: '<div class="results-bar"><span>1/2 Recuperando pasajes en SQLite FTS5...</span></div>' }],
            zones: [{ sel: '#askForm', label: '1 · API REST → SQLite', blockId: 'servidor-http' }] },
          { status: 'Con los top fragmentos locales, ollama.blood arma el prompt acotado para Qwen2.5-1.5B.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#answerContainer', html: '<div class="notice">Generando síntesis local con Qwen2.5-1.5B usando 3 fragmentos recuperados...</div>' }, { sel: '#resultsContainer', html: EXCERPTS_FTS }],
            zones: [{ sel: '#answerContainer', label: '2 · Puente de IA Local', blockId: 'cliente-llm' }] },
          { status: 'Llega la síntesis en español citada por archivo y página junto a los fragmentos fuente.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#answerContainer', html: AI_SYNTHESIS }, { sel: '#resultsContainer', html: EXCERPTS_FTS }],
            zones: [{ sel: '#answerContainer', label: '3 · IA Local (Qwen 1.5B)', blockId: 'motor-ia' }] }
        ]
      },
      'pregunta-general': {
        defaultInput: '¿de qué se tratan estos apuntes?',
        basePatches: AI_ON,
        steps: [
          { status: 'Pregunta amplia sin palabras literales → FTS5 devuelve 0 coincidencias exactas.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }],
            zones: [{ sel: '#askForm', label: '1 · Pregunta amplia' }] },
          { status: 'Fallback automático: sample_overview_chunks toma los primeros chunks de cada PDF.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#resultsContainer', html: '<div class="notice">Sin coincidencias literales en FTS5 — usando vista general (primeros fragmentos de tus documentos).</div>' }],
            zones: [{ sel: '#resultsContainer', label: '2 · Fallback overview', tone: 'ai' }] },
          { status: 'Qwen 1.5B sintetiza de qué tratan los apuntes completos con citas iniciales.',
            patches: [{ sel: '#questionInput', value: '{{input}}' }, { sel: '#answerContainer', html: OVERVIEW_SYNTHESIS }, { sel: '#resultsContainer', html: '<div class="notice">Vista general activa (used_overview: true) · 10 documentos muestreados.</div>' }],
            zones: [{ sel: '#answerContainer', label: '3 · Resumen global', tone: 'ok' }] }
        ]
      },
      'encender-ia': {
        basePatches: [{ sel: '#modeDirectBtn', removeClass: 'active' }, { sel: '#modeAiBtn', addClass: 'active' }, { sel: '#llmBar', show: 'flex' }],
        steps: [
          { status: 'Usuario pulsa "Encender IA" → POST /api/ollama/start comprueba si :8081 ya responde.',
            patches: [{ sel: '#llmLed', addClass: 'busy' }, { sel: '#llmLabel', text: 'comprobando...' }],
            zones: [{ sel: '#llmBar', label: '1 · Click Encender IA' }] },
          { status: 'WMI Win32_Process lanza llama-server.exe en segundo plano sin abrir consola.',
            patches: [{ sel: '#llmLed', addClass: 'busy' }, { sel: '#llmLabel', text: 'cargando...' }, { sel: '#llmNote', addClass: 'show', text: 'Cargando Qwen 1.5B en memoria local (~3-5 segundos)...' }],
            zones: [{ sel: '#llmNote', label: '2 · Cargando .gguf', tone: 'ai' }] },
          { status: '/health responde 200 → LED verde encendido y botón cambia a "Apagar".',
            patches: [...AI_ON, { sel: '#llmNote', addClass: 'show ok', text: 'IA local lista en 4.8 s (qwen2.5-1.5b-instruct-q4_k_m.gguf).' }],
            zones: [{ sel: '#llmBar', label: '3 · IA lista (offline)', tone: 'ok' }] }
        ]
      },
      'apagar-ia': {
        steps: [
          { status: 'Usuario pulsa "Apagar" → POST /api/ollama/stop solicita detener llama-server.exe.',
            patches: AI_ON,
            zones: [{ sel: '#stopLlmBtn', label: '1 · Click Apagar' }] },
          { status: 'Proceso detenido (~1.5 GB RAM liberados); las búsquedas FTS5 siguen activas.',
            patches: [{ sel: '#modeDirectBtn', removeClass: 'active' }, { sel: '#modeAiBtn', addClass: 'active' }, { sel: '#llmBar', show: 'flex' }, { sel: '#llmLabel', text: 'apagada' }, { sel: '#llmNote', addClass: 'show', text: 'IA local detenida (RAM liberada).' }],
            zones: [{ sel: '#llmBar', label: '2 · RAM liberada', tone: 'ok' }] }
        ]
      },
      'gestionar-docs': {
        steps: [
          { status: 'Click en × o "Vaciar índice" → DELETE /api/docs/{id} o DELETE /api/docs.',
            zones: [{ sel: '#docList', label: '1 · Acción en biblioteca' }] },
          { status: 'SQLite borra rowids en chunks_fts, chunks y docs → la lista lateral se sincroniza.',
            patches: [{ sel: '#docCount', text: '9' }, { sel: '#chunkStats', text: '267 fragmentos' }, { sel: '#dirStatus', text: 'Documento quitado del índice SQLite.', addClass: 'ok' }],
            zones: [{ sel: '#docList', label: '2 · Índice sincronizado', tone: 'ok' }] }
        ]
      },
      'arranque-bat': {
        steps: [
          { status: 'iniciar_bloodrag.bat ejecuta bloodrag.exe --port 8080 en segundo plano.',
            patches: [{ sel: '#resultsContainer', html: '<div class="notice">Iniciando servidor local bloodrag.exe en http://127.0.0.1:8080...</div>' }],
            zones: [{ sel: '.masthead', label: '1 · Arranque .exe' }] },
          { status: 'init_schema abre bloodrag.db y recupera active_dir + documentos ya indexados.',
            patches: [{ sel: '#dirStatus', text: 'bloodrag.db abierto · 10 documentos listos', addClass: 'ok' }],
            zones: [{ sel: '#docList', label: '2 · SQLite cargado', tone: 'ai' }] },
          { status: 'El navegador abre http://127.0.0.1:8080 con la interfaz embebida lista.',
            zones: [{ sel: '#askForm', label: '3 · Lista para usar', tone: 'ok' }] }
        ]
      }
    }
  };
})(window.MapaArq);
