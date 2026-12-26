window.MapaArq = window.MapaArq || {};

/**
 * Nivel 2: archivos reales de BloodRAG por bloque + esquema SQLite en el bloque de BD.
 */
window.MapaArq.BLOCK_FILES = {
  'arranque-cli': {
    app: [
      { title: '1. Lanzador Windows', file: 'iniciar_bloodrag.bat', desc: 'Cambia al directorio del script, abre http://127.0.0.1:8080 tras 1s y corre bloodrag.exe en primer plano.' },
      { title: '2. Parser CLI y wiring', file: 'main.blood (parse_cli, main)', desc: 'Lee --port, --db, --dir y --lan; provee Host, ClientFetch (allow_http/private_ips), sql.sqlite.Open y App.Rag.' },
      { title: '3. Indexado inicial', file: 'main.blood (init_schema + ingest_dir)', desc: 'Crea tablas si faltan, indexa --dir opcionalmente y arranca http.serve_with con límite de 32 MiB.' }
    ],
    infra: [
      { title: 'Manifiesto y capacidades', file: 'package.blood + package.lock', desc: 'Declara deps (pdf, sql, sql.sqlite, http) y grants explícitos (.Clock, .Fs, .Net, .Process, .Random, .Scheduler).' },
      { title: 'Compilación release', file: 'blood build -o bloodrag.exe', desc: 'Genera un único binario nativo de 7.8 MB usando LLVM/Clang 23 + lld-link + Windows SDK.' }
    ]
  },
  'interfaz-web': {
    app: [
      { title: '1. Documento HTML embebido', file: 'ui.blood (pub const INDEX_HTML)', desc: 'Raw string r#"..."# con estética editorial papel/tinta, barra de biblioteca y escritorio de búsqueda.' },
      { title: '2. Biblioteca y drag & drop', file: 'ui.blood (indexFolder, uploadFiles, refreshDocs)', desc: 'Conecta con /api/pick-dir, /api/index-dir, /api/upload y /api/docs; recuerda la carpeta activa.' },
      { title: '3. Buscador y panel IA', file: 'ui.blood (setMode, startLlmBtn, askForm)', desc: 'Alterna Búsqueda directa vs Con IA local, muestra tiempos en ms, resalta coincidencias y soporta atajo /.' }
    ],
    infra: [
      { title: 'Cero dependencias frontend', file: 'ui.blood', desc: 'Sin Node, sin npm ni CDNs externos: se compila dentro de bloodrag.exe y funciona 100% offline.' }
    ]
  },
  'carpeta-pdfs': {
    app: [
      { title: '1. Recorrido recursivo', file: 'store.blood (collect_files_recursive)', desc: 'Usa std.sys.Fs.list ignorando carpetas ocultas (.) hasta profundidad 12 y filtrando .pdf/.txt/.md.' },
      { title: '2. Lectura binaria', file: 'store.blood (ingest_dir → std.sys.Fs.read)', desc: 'Lee bytes del disco para calcular BLAKE3 y pasar el slice al extractor.' }
    ],
    infra: [
      { title: 'Simulación en tests', file: 'store_tests.blood (provide { std.sys.MemFs })', desc: 'En blood test se reemplaza el disco real por MemFs en memoria sin crear archivos.' }
    ]
  },
  'selector-win': {
    app: [
      { title: '1. Diálogo nativo de carpeta', file: 'server.blood (handle_pick_dir)', desc: 'Ejecuta PowerShell -STA con Form TopMost + FolderBrowserDialog devolviendo la ruta en UTF-8.' },
      { title: '2. Arranque desacoplado WMI', file: 'ollama.blood (start_ollama_service)', desc: 'Invoca Win32_Process.Create (ShowWindow=0) para que llama-server sobreviva al cierre del Job Object.' },
      { title: '3. Apagado limpio', file: 'ollama.blood (stop_local_llm)', desc: 'Ejecuta Stop-Process sobre llama-server para liberar RAM al instante desde la web.' }
    ],
    infra: [
      { title: 'Autoridad de procesos', file: 'std.sys.Process (Test en pruebas)', desc: 'En server_tests.blood se inyecta std.sys.Process.Test para no lanzar ventanas reales durante tests.' }
    ]
  },
  'servidor-http': {
    app: [
      { title: '1. Router declarativo', file: 'server.blood (layer App.Rag : http.App)', desc: 'Registra 11 rutas (GET /, /api/docs, POST /api/upload con 32 MiB, /api/index-dir, /api/pick-dir, /api/ask, /api/ollama/*).' },
      { title: '2. Query & sanitización', file: 'server.blood (percent_decode, query_param, sanitize_upload_name)', desc: 'Decodifica ?name= y ?url= en UTF-8 y elimina barras de ruta en archivos subidos.' },
      { title: '3. Orquestación de /api/ask', file: 'server.blood (handle_ask)', desc: 'Mide latencia en microsegundos (std.perf.now_ns), aplica fallback overview y coordina con la IA local.' }
    ],
    infra: [
      { title: 'Tests sin abrir sockets', file: 'server_tests.blood (http.call)', desc: 'Prueba los 8 flujos HTTP en memoria con MemFs, sqlite.Memory y Client.Stub.' }
    ]
  },
  'motor-store': {
    app: [
      { title: '1. Deduplicación BLAKE3', file: 'store.blood (hex_blake3, ingest_bytes)', desc: 'Calcula hash BLAKE3 de 64 hex; omite archivos sin cambios o reemplaza versiones editadas.' },
      { title: '2. Chunking UTF-8 seguro', file: 'store.blood (normalize_text, chunk_text)', desc: 'Corta en ventanas de ~900 bytes con 140 de solapamiento respetando floor_char_boundary y palabras.' },
      { title: '3. Búsqueda FTS5 + ranking', file: 'store.blood (extract_query_terms, search_chunks, score_hit)', desc: 'Limpia signos y stopwords, prueba AND por prefijo, fusiona OR y puntúa por frecuencia y título.' },
      { title: '4. Fallback de vista general', file: 'store.blood (sample_overview_chunks)', desc: 'Si una pregunta amplia ("de qué trata") da 0 hits literales, devuelve los primeros chunks de cada doc.' }
    ],
    infra: [
      { title: 'Suite de tests del motor', file: 'store_tests.blood', desc: 'Valida acentos UTF-8, stopwords, PDF real en memoria, deduplicación BLAKE3, FTS5, OR y borrado.' }
    ]
  },
  'extractor-pdf': {
    app: [
      { title: '1. Parseo y árbol de páginas', file: 'pdf_extract.blood (extract_pdf_pages_unicode)', desc: 'Usa pkg/pdf (parse_doc, collect_pages, resolve_obj) y hereda /Resources por página.' },
      { title: '2. CMaps /ToUnicode y fuentes', file: 'pdf_extract.blood (load_fonts_from_resources, parse_tounicode_cmap)', desc: 'Descomprime /FlateDecode y parsea codespacerange, bfchar y bfrange (UTF-16BE → UTF-8) + WinAnsi.' },
      { title: '3. Streams y Form XObjects', file: 'pdf_extract.blood (extract_text_from_stream, extract_form_xobjects)', desc: 'Tokeniza BT/ET, Tf, Tj/TJ, Td/Tm y operadores Do para extraer texto en orden con saltos de línea.' }
    ],
    infra: [
      { title: 'Dependencia nativa', file: 'package.blood (Dep { name: "pdf", source: .Blood })', desc: 'Cero librerías C externas ni Python; validado en vivo con 10 PDFs reales (268 páginas en 1.24 s).' }
    ]
  },
  'cliente-llm': {
    app: [
      { title: '1. Prompt con citas', file: 'ollama.blood (build_rag_prompt, rag_system_prompt)', desc: 'Recorta los 3 mejores fragmentos (máx. 520 bytes c/u) y exige citas [Archivo, pag. N] en español.' },
      { title: '2. Protocolo dual HTTP', file: 'ollama.blood (ask_via_openai_chat, ask_ollama)', desc: 'Intenta POST /v1/chat/completions (llama-server/OpenAI) y si responde 404 cae a /api/generate (Ollama).' },
      { title: '3. Autodetección y health', file: 'ollama.blood (list_ollama_models, is_llama_health_ok)', desc: 'Consulta /v1/models, /api/tags y /health; busca llm\\llama-server.exe + *.gguf o ollama.exe.' }
    ],
    infra: [
      { title: 'Tests con stub HTTP', file: 'store_tests.blood + server_tests.blood', desc: 'Usa http.Client.Stub para verificar requests y respuestas JSON sin encender ningún modelo real.' }
    ]
  },
  'motor-ia': {
    app: [
      { title: '1. Binario llama-server', file: 'llm/llama-server.exe (+ ggml*.dll)', desc: 'Compilación llama.cpp b13721 (~30 MB), arrancado con -ngl 0 -np 1 -c 2048 -t 4 --no-ui --no-warmup.' },
      { title: '2. Modelo cuantizado GGUF', file: 'llm/qwen2.5-1.5b-instruct-q4_k_m.gguf', desc: 'Modelo de 1.04 GB excelente en español; carga en ~4.8 s en Ryzen 5 3500U sin ocupar GPU.' }
    ],
    infra: [
      { title: 'Excluido de Git', file: '.gitignore (llm/, *.gguf)', desc: 'Se descarga aparte para mantener el repositorio liviano; compatible también con Ollama en :11434.' }
    ]
  },
  'sqlite-db': {
    schema: {
      tables: [
        { name: 'docs', cols: 'id PK · name · path UNIQUE · content_hash (BLAKE3) · page_count · chunk_count · indexed_at' },
        { name: 'chunks', cols: 'id PK · doc_id FK · page_num · chunk_idx · content' },
        { name: 'chunks_fts (VIRTUAL FTS5)', cols: 'rowid (= chunks.id) · content · doc_name' },
        { name: 'settings', cols: 'key PK (ej. "active_dir") · value' }
      ],
      relations: [
        'docs (1) ──< (N) chunks (índice idx_chunks_doc_id)',
        'chunks (1) ── (1) chunks_fts (sincronizado por rowid en insert y delete)'
      ],
      states: [
        { label: 'Ingesta de archivo', flow: 'nuevo → indexed | mismo hash → skipped | sin texto → empty | fallo → error' }
      ]
    },
    app: [
      { title: '1. Creación de esquema', file: 'store.blood (init_schema)', desc: 'Ejecuta CREATE TABLE IF NOT EXISTS para docs, chunks, chunks_fts y settings al iniciar.' },
      { title: '2. Mapeo automático', file: 'store.blood (@derive(sql.Row))', desc: 'Mapea filas directo a DocInfo, SearchHit, ExistingDoc, ChunkDetailRow e IdRow sin boilerplate.' }
    ],
    infra: [
      { title: 'Motor embebido + tests', file: 'pkg/sql + pkg/sql.sqlite (bsqlite)', desc: 'En producción usa sql.sqlite.Open("bloodrag.db"); en tests sql.sqlite.Memory.' }
    ]
  }
};
