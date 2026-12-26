window.MapaArq = window.MapaArq || {};

/**
 * Caminos seleccionables de BloodRAG con ejemplo real Entrada → Salida.
 */
window.MapaArq.FLOWS = [
  {
    id: 'elegir-carpeta', group: 'Carpeta y Archivos', method: 'POST', entry: '/api/pick-dir → /api/index-dir',
    title: 'Elegir carpeta e indexar PDFs',
    summary: 'Abre el selector nativo de Windows, recorre la carpeta, extrae texto Unicode por página y guarda en SQLite FTS5.',
    example: { in: 'Carpeta: Diseño de Sistemas (10 PDFs · 19 MB)', out: '1.24 s · indexed: 10, pages: 268, chunks: 268, active_dir guardado' },
    nodes: ['interfaz-web', 'servidor-http', 'selector-win', 'motor-store', 'carpeta-pdfs', 'extractor-pdf', 'sqlite-db'],
    edges: ['e-web-srv', 'e-srv-win', 'e-srv-store', 'e-store-fs', 'e-store-pdf', 'e-store-db'],
    edgeLabels: { 'e-web-srv': '1 · pick + index-dir', 'e-srv-win': '2 · diálogo carpeta', 'e-srv-store': '3 · ingest_dir()', 'e-store-fs': '4 · lee .pdf/.txt/.md', 'e-store-pdf': '5 · extrae páginas', 'e-store-db': '6 · guarda FTS5 + dir' },
    steps: [
      { title: '1. Selector nativo de carpeta', text: 'POST /api/pick-dir abre FolderBrowserDialog TopMost en PowerShell y devuelve la ruta UTF-8.', nodes: ['interfaz-web', 'servidor-http', 'selector-win'], edges: ['e-web-srv', 'e-srv-win'] },
      { title: '2. Escaneo recursivo y hash BLAKE3', text: 'ingest_dir lee archivos locales con std.sys.Fs y saltea los que ya tienen el mismo hash en docs.', nodes: ['servidor-http', 'motor-store', 'carpeta-pdfs'], edges: ['e-srv-store', 'e-store-fs'] },
      { title: '3. Extracción PDF Unicode por página', text: 'pdf_extract.blood decodifica /FlateDecode y CMaps /ToUnicode (Type0) conservando tildes y página exacta.', nodes: ['motor-store', 'extractor-pdf'], edges: ['e-store-pdf'] },
      { title: '4. Chunking y guardado en SQLite FTS5', text: 'Divide cada página en chunks UTF-8, inserta en docs/chunks/chunks_fts y guarda active_dir en settings.', nodes: ['motor-store', 'sqlite-db'], edges: ['e-store-db'] }
    ]
  },
  {
    id: 'subir-archivo', group: 'Carpeta y Archivos', method: 'POST', entry: '/api/upload?name=...',
    title: 'Arrastrar o subir archivo suelto',
    summary: 'Sube bytes crudos hasta 32 MiB desde el navegador, extrae texto y deduplica por BLAKE3 sin tocar carpetas.',
    example: { in: 'POST /api/upload?name=Contrato.pdf (raw bytes)', out: '200 OK · { status: "indexed", pages: 12, chunks: 15 }' },
    nodes: ['interfaz-web', 'servidor-http', 'motor-store', 'extractor-pdf', 'sqlite-db'],
    edges: ['e-web-srv', 'e-srv-store', 'e-store-pdf', 'e-store-db'],
    edgeLabels: { 'e-web-srv': '1 · bytes (≤32 MiB)', 'e-srv-store': '2 · ingest_bytes()', 'e-store-pdf': '3 · extrae PDF', 'e-store-db': '4 · inserta FTS5' },
    steps: [
      { title: '1. Envío binario directo', text: 'ui.blood manda el ArrayBuffer con ?name= sanitizado en server.blood (límite de ruta 32 MiB).', nodes: ['interfaz-web', 'servidor-http'], edges: ['e-web-srv'] },
      { title: '2. Hash BLAKE3 y extracción', text: 'Si el archivo ya existe con idéntico hash devuelve skipped; si cambió, extrae páginas y trocea.', nodes: ['servidor-http', 'motor-store', 'extractor-pdf'], edges: ['e-srv-store', 'e-store-pdf'] },
      { title: '3. Persistencia local', text: 'Guarda el documento y sus fragmentos en bloodrag.db + índice invertido chunks_fts.', nodes: ['motor-store', 'sqlite-db'], edges: ['e-store-db'] }
    ]
  },
  {
    id: 'buscar-directo', group: 'Búsqueda y RAG', method: 'POST', entry: '/api/ask (FTS5)',
    title: 'Búsqueda directa en milisegundos',
    summary: 'Busca en SQLite FTS5 sin encender IA: limpia stopwords, prueba AND por prefijo, cae a OR y rankea resultados.',
    example: { in: '{ question: "arquitectura patrones sistema", use_ollama: false }', out: '2.08 ms · [Unidad 1.3.pdf, pág. 10] + texto resaltado' },
    nodes: ['interfaz-web', 'servidor-http', 'motor-store', 'sqlite-db'],
    edges: ['e-web-srv', 'e-srv-store', 'e-store-db'],
    edgeLabels: { 'e-web-srv': '1 · POST /api/ask', 'e-srv-store': '2 · search_chunks()', 'e-store-db': '3 · FTS5 MATCH' },
    steps: [
      { title: '1. Llega la consulta sin IA', text: 'handle_ask toma std.perf.now_ns() para medir el tiempo exacto en microsegundos.', nodes: ['interfaz-web', 'servidor-http'], edges: ['e-web-srv'] },
      { title: '2. Limpieza y FTS5 MATCH', text: 'extract_query_terms quita signos y stopwords; consulta chunks_fts MATCH y fusiona OR si AND da 0.', nodes: ['servidor-http', 'motor-store', 'sqlite-db'], edges: ['e-srv-store', 'e-store-db'] },
      { title: '3. Ranking y resaltado', text: 'score_hit ordena los mejores fragmentos y la UI los muestra con archivo, página y marcador amarillo.', nodes: ['interfaz-web', 'motor-store'], edges: ['e-web-srv', 'e-srv-store'] }
    ]
  },
  {
    id: 'preguntar-ia', group: 'Búsqueda y RAG', method: 'POST', entry: '/api/ask (RAG)',
    title: 'Pregunta con síntesis de IA local',
    summary: 'Combina FTS5 local (~14 ms) con Qwen2.5-1.5B en llama-server (:8081) para redactar respuesta citada 100% offline.',
    example: { in: '{ question: "¿Qué es la arquitectura de software?", use_ollama: true }', out: '17.2 s · Síntesis en español + citas [Unidad 1.3.pdf, pág. 10]' },
    nodes: ['interfaz-web', 'servidor-http', 'motor-store', 'sqlite-db', 'cliente-llm', 'motor-ia'],
    edges: ['e-web-srv', 'e-srv-store', 'e-store-db', 'e-srv-llm', 'e-llm-ia'],
    edgeLabels: { 'e-web-srv': '1 · POST /api/ask', 'e-srv-store': '2 · top 5 chunks', 'e-store-db': '3 · lee pasajes', 'e-srv-llm': '4 · arma prompt', 'e-llm-ia': '5 · /v1/chat/completions' },
    steps: [
      { title: '1. Recuperación local (Retrieval)', text: 'search_chunks obtiene los fragmentos más relevantes de bloodrag.db en pocos milisegundos.', nodes: ['interfaz-web', 'servidor-http', 'motor-store', 'sqlite-db'], edges: ['e-web-srv', 'e-srv-store', 'e-store-db'] },
      { title: '2. Construcción de prompt acotado', text: 'ollama.blood toma los 3 mejores fragmentos (≤520 bytes c/u) con instrucciones de citar [Archivo, pag. N].', nodes: ['servidor-http', 'cliente-llm'], edges: ['e-srv-llm'] },
      { title: '3. Generación offline en Qwen 1.5B', text: 'POST :8081/v1/chat/completions genera la respuesta; si la IA está apagada, igual devuelve los pasajes.', nodes: ['cliente-llm', 'motor-ia'], edges: ['e-llm-ia'] }
    ]
  },
  {
    id: 'pregunta-general', group: 'Búsqueda y RAG', method: 'POST', entry: '/api/ask (overview)',
    title: 'Pregunta amplia ("¿de qué trata?")',
    summary: 'Si FTS5 no encuentra palabras literales pero hay archivos indexados, toma chunks iniciales como vista general.',
    example: { in: '{ question: "de que se trata", use_ollama: true }', out: 'used_overview: true · primeros chunks de cada PDF → resumen IA' },
    nodes: ['interfaz-web', 'servidor-http', 'motor-store', 'sqlite-db', 'cliente-llm', 'motor-ia'],
    edges: ['e-web-srv', 'e-srv-store', 'e-store-db', 'e-srv-llm', 'e-llm-ia'],
    edgeLabels: { 'e-web-srv': '1 · pregunta amplia', 'e-srv-store': '2 · fallback overview', 'e-store-db': '3 · chunk_idx <= 1', 'e-srv-llm': '4 · resume docs', 'e-llm-ia': '5 · genera síntesis' },
    steps: [
      { title: '1. FTS5 sin coincidencias literales', text: 'search_chunks devuelve vacío porque la pregunta no repite términos exactos de los apuntes.', nodes: ['interfaz-web', 'servidor-http', 'motor-store'], edges: ['e-web-srv', 'e-srv-store'] },
      { title: '2. Muestreo de vista general', text: 'sample_overview_chunks selecciona los primeros fragmentos (chunk_idx <= 1) y marca used_overview=true.', nodes: ['motor-store', 'sqlite-db'], edges: ['e-store-db'] },
      { title: '3. Síntesis opcional', text: 'Si el modo IA está activo, Qwen2.5-1.5B resume de qué tratan los documentos usando esos inicios.', nodes: ['servidor-http', 'cliente-llm', 'motor-ia'], edges: ['e-srv-llm', 'e-llm-ia'] }
    ]
  },
  {
    id: 'encender-ia', group: 'Control IA Local', method: 'POST', entry: '/api/ollama/start',
    title: 'Encender IA local (1 clic)',
    summary: 'Ubica llm/llama-server.exe + .gguf, lo lanza desacoplado vía WMI y espera /health 200 (~4.8 s).',
    example: { in: 'Click "Encender IA" → POST /api/ollama/start', out: '4.8 s · { ok: true, models: ["qwen2.5-1.5b-instruct-q4_k_m.gguf"] }' },
    nodes: ['interfaz-web', 'servidor-http', 'cliente-llm', 'selector-win', 'motor-ia'],
    edges: ['e-web-srv', 'e-srv-llm', 'e-win-ia', 'e-llm-ia'],
    edgeLabels: { 'e-web-srv': '1 · POST /start', 'e-srv-llm': '2 · ubica .gguf', 'e-win-ia': '3 · Win32_Process', 'e-llm-ia': '4 · poll /health' },
    steps: [
      { title: '1. Chequea si ya responde', text: 'start_ollama_service consulta /v1/models; si ya está encendido vuelve al instante.', nodes: ['interfaz-web', 'servidor-http', 'cliente-llm', 'motor-ia'], edges: ['e-web-srv', 'e-srv-llm', 'e-llm-ia'] },
      { title: '2. Lanza llama-server desacoplado', text: 'Win32_Process.Create inicia llama-server.exe en CPU AVX2 (-ngl 0 -np 1 --no-warmup) sin ventana.', nodes: ['selector-win', 'motor-ia'], edges: ['e-win-ia'] },
      { title: '3. Espera /health 200', text: 'Hace polling cada 400 ms hasta que el modelo termina de cargar en RAM y habilita el modo IA.', nodes: ['cliente-llm', 'motor-ia'], edges: ['e-llm-ia'] }
    ]
  },
  {
    id: 'apagar-ia', group: 'Control IA Local', method: 'POST', entry: '/api/ollama/stop',
    title: 'Apagar IA y liberar RAM',
    summary: 'Detiene llama-server.exe para devolver ~1.5 GB de RAM sin cerrar BloodRAG ni el índice SQLite.',
    example: { in: 'Click "Apagar" → POST /api/ollama/stop', out: '200 OK · { ok: true, message: "IA local detenida (RAM liberada)." }' },
    nodes: ['interfaz-web', 'servidor-http', 'cliente-llm', 'selector-win', 'motor-ia'],
    edges: ['e-web-srv', 'e-srv-llm', 'e-win-ia'],
    edgeLabels: { 'e-web-srv': '1 · POST /stop', 'e-srv-llm': '2 · stop_local_llm()', 'e-win-ia': '3 · Stop-Process' },
    steps: [
      { title: '1. Solicita apagado desde la barra', text: 'handle_ollama_stop delega en ollama.blood sin afectar búsquedas directas.', nodes: ['interfaz-web', 'servidor-http', 'cliente-llm'], edges: ['e-web-srv', 'e-srv-llm'] },
      { title: '2. Finaliza llama-server.exe', text: 'Stop-Process libera la memoria del modelo y actualiza el indicador a "apagada".', nodes: ['selector-win', 'motor-ia'], edges: ['e-win-ia'] }
    ]
  },
  {
    id: 'gestionar-docs', group: 'Biblioteca SQLite', method: 'CRUD', entry: 'GET / DELETE /api/docs',
    title: 'Listar, quitar o vaciar índice',
    summary: 'Consulta documentos y active_dir, borra un documento puntual (con sus rowids FTS5) o vacía toda la base.',
    example: { in: 'DELETE /api/docs/4  (o DELETE /api/docs)', out: '200 OK · borra filas en chunks_fts, chunks y docs' },
    nodes: ['interfaz-web', 'servidor-http', 'motor-store', 'sqlite-db'],
    edges: ['e-web-srv', 'e-srv-store', 'e-store-db'],
    edgeLabels: { 'e-web-srv': '1 · GET/DEL /api/docs', 'e-srv-store': '2 · list/delete/clear', 'e-store-db': '3 · sincroniza FTS5' },
    steps: [
      { title: '1. Carga o acción en barra lateral', text: 'refreshDocs llama a GET /api/docs; el botón × borra un doc y "Vaciar índice" llama a DELETE /api/docs.', nodes: ['interfaz-web', 'servidor-http'], edges: ['e-web-srv'] },
      { title: '2. Borrado sincronizado en SQLite', text: 'delete_doc y clear_all_docs eliminan primero cada rowid en chunks_fts y luego chunks y docs.', nodes: ['motor-store', 'sqlite-db'], edges: ['e-srv-store', 'e-store-db'] }
    ]
  },
  {
    id: 'arranque-bat', group: 'Arranque y CLI', method: 'CLI', entry: 'iniciar_bloodrag.bat / bloodrag.exe',
    title: 'Arranque local o con --dir / --lan',
    summary: 'Levanta bloodrag.exe, inicializa SQLite, opcionalmente indexa --dir al inicio y abre localhost:8080.',
    example: { in: 'iniciar_bloodrag.bat (o bloodrag.exe --lan --port 8080)', out: 'BloodRAG listo en http://127.0.0.1:8080 + abre navegador' },
    nodes: ['arranque-cli', 'interfaz-web', 'servidor-http', 'motor-store', 'sqlite-db'],
    edges: ['e-cli-web', 'e-srv-store', 'e-store-db'],
    extraEdges: [{ id: 'ef-cli-srv', from: 'arranque-cli', to: 'servidor-http', label: '1 · provee App.Rag', route: 'bottom-right-elbow' }],
    edgeLabels: { 'e-cli-web': '3 · abre navegador', 'e-srv-store': '2 · init_schema()', 'e-store-db': '2b · abre bloodrag.db' },
    steps: [
      { title: '1. Parseo CLI y wiring de servicios', text: 'main.blood lee flags y conecta Host, ClientFetch, sql.sqlite.Open y App.Rag.', nodes: ['arranque-cli', 'servidor-http'], edges: ['ef-cli-srv'] },
      { title: '2. Inicializa esquema y BD local', text: 'init_schema crea tablas si es la primera vez y opcionalmente indexa --dir antes de escuchar.', nodes: ['servidor-http', 'motor-store', 'sqlite-db'], edges: ['e-srv-store', 'e-store-db'] },
      { title: '3. Abre la web en tu navegador', text: 'iniciar_bloodrag.bat espera 1 s y lanza http://127.0.0.1:8080 automáticamente.', nodes: ['arranque-cli', 'interfaz-web'], edges: ['e-cli-web'] }
    ]
  }
];
