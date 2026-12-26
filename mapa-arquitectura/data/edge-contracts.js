window.MapaArq = window.MapaArq || {};

/**
 * Contratos de datos de cada flecha (base y extraEdges de caminos).
 */
window.MapaArq.EDGE_CONTRACTS = {
  'e-cli-web': {
    protocol: 'Windows Shell · Navegador local',
    endpoint: 'Start-Process "http://127.0.0.1:8080" (tras 1 s de espera)',
    request: 'Doble clic en iniciar_bloodrag.bat (puerto por defecto 8080)',
    response: 'Abre la pestaña de BloodRAG en el navegador predeterminado',
    errors: ['Si falta bloodrag.exe detiene el .bat indicando compilar con blood build'],
    sender: 'iniciar_bloodrag.bat', receiver: 'Navegador → ui.blood'
  },
  'e-web-srv': {
    protocol: 'HTTP/1.1 · localhost:8080',
    endpoint: 'GET / · GET/DEL /api/docs · POST /api/upload · /api/index-dir · /api/pick-dir · /api/ask · /api/ollama/*',
    headers: ['Content-Type: application/json (o bytes crudos en /api/upload)'],
    request: 'JSON de consulta/carpeta o ArrayBuffer del archivo (máx. 32 MiB)',
    response: '200 OK → HTML editorial (GET /) o JSON tipado (@derive(std.Json))',
    errors: ['400 JSON/parámetro inválido o carpeta inexistente', '500 Error de SQLite o búsqueda FTS5'],
    sender: 'ui.blood (fetch JS)', receiver: 'server.blood (App.Rag.handle)'
  },
  'e-srv-win': {
    protocol: 'std.sys.Process · PowerShell -NoProfile -STA',
    endpoint: 'FolderBrowserDialog (TopMost) con salida UTF-8 en stdout',
    request: 'POST /api/pick-dir (timeout 180 s mientras el usuario elige)',
    response: 'PickDirRes { picked: true, dir: "C:\\...\\Diseño de Sistemas", error: "" }',
    errors: ['Si cancela el cuadro: picked=false, dir=""', 'Si falla PowerShell devuelve error descriptivo'],
    sender: 'server.blood (handle_pick_dir)', receiver: 'PowerShell System.Windows.Forms'
  },
  'e-win-ia': {
    protocol: 'WMI · Win32_Process.Create / Stop-Process',
    endpoint: 'llama-server.exe -m <gguf> --host 127.0.0.1 --port 8081 -c 2048 -np 1 -t 4 -ngl 0 --no-ui --no-warmup',
    request: 'ShowWindow=0, CurrentDirectory=<carpeta llm\\> (fuera del Job Object de Blood)',
    response: 'Proceso persistente llama-server.exe (o terminación limpia en /api/ollama/stop)',
    errors: ['Si no existe llm\\llama-server.exe prueba fallback a ollama.exe serve'],
    sender: 'ollama.blood (start_ollama_service / stop_local_llm)', receiver: 'Windows WMI → llm/llama-server.exe'
  },
  'e-srv-store': {
    protocol: 'Llamada directa Blood · needs { sql.Db, std.sys.Fs }',
    endpoint: 'ingest_dir / ingest_bytes / search_chunks / sample_overview_chunks / list_docs / delete_doc / clear_all_docs',
    request: 'Ruta de carpeta, bytes de archivo, pregunta + top_k o doc_id',
    response: 'IngestSummary, IngestFileResult, Vec<SearchHit> o Vec<DocInfo>',
    errors: ['RagError { message } (carpeta/PDF inválido)', 'sql.Error (fallo de base de datos)'],
    sender: 'server.blood (handlers)', receiver: 'store.blood'
  },
  'e-srv-llm': {
    protocol: 'Llamada directa Blood · needs { http.Client, std.sys.Process }',
    endpoint: 'ask_ollama(url, model, q, hits) · list_ollama_models(url) · start_ollama_service(url) · stop_local_llm()',
    request: 'URL local (:8081 o :11434), nombre de modelo, pregunta y top 3 fragmentos',
    response: 'Respuesta redactada en español con citas, lista de modelos o OllamaStartRes',
    errors: ['RagError si el servidor IA está apagado (handle_ask conserva los hits locales)'],
    sender: 'server.blood (handle_ask / handle_ollama_*)', receiver: 'ollama.blood'
  },
  'e-llm-ia': {
    protocol: 'HTTP/1.1 · localhost:8081 (o :11434 Ollama)',
    endpoint: 'POST /v1/chat/completions · GET /v1/models · GET /health (fallback /api/generate y /api/tags)',
    headers: ['Content-Type: application/json (ClientFetch allow_http: true, allow_private_ips: true)'],
    request: '{ model, temperature: 0.2, max_tokens: 260, messages: [system, user con 3 fuentes] }',
    response: '200 OK → { choices: [{ message: { content: "..." } }] } o { status: "ok" }',
    errors: ['Connection refused si la IA está apagada', '404 en /v1/chat/completions activa fallback a /api/generate'],
    sender: 'ollama.blood (http.Client.execute)', receiver: 'llama-server.exe (:8081) / Ollama (:11434)'
  },
  'e-store-fs': {
    protocol: 'std.sys.Fs (OS nativo / MemFs en tests)',
    endpoint: 'Fs.exists(dir) · Fs.list(dir) · Fs.read(path)',
    request: 'Recorrido recursivo hasta 12 niveles filtrando .pdf, .txt y .md',
    response: 'Vec<DirEntry> y Vec<u8> con los bytes crudos de cada documento',
    errors: ['Carpeta inexistente → RagError', 'Error de lectura en un archivo se reporta sin frenar el lote'],
    sender: 'store.blood (ingest_dir)', receiver: 'Disco local (std.sys.Fs)'
  },
  'e-store-pdf': {
    protocol: 'Llamada directa Blood · pkg/pdf',
    endpoint: 'extract_pages_from_bytes(name, data) → extract_pdf_pages_unicode(data)',
    request: 'Slice prestado [u8] del archivo PDF (cero copia de entrada)',
    response: 'Vec<str> con el texto UTF-8 limpio de cada página (1-indexed)',
    errors: ['PDF corrupto → RagError', 'PDF solo imagen sin capa de texto → páginas vacías → status: "empty"'],
    sender: 'store.blood (ingest_bytes)', receiver: 'pdf_extract.blood'
  },
  'e-store-db': {
    protocol: 'SQL embebido · pkg/sql → bsqlite (bloodrag.db)',
    endpoint: 'INSERT/DELETE en docs, chunks, chunks_fts · SELECT rowid FROM chunks_fts WHERE chunks_fts MATCH ?',
    request: 'Parámetros tipados [sql.text(...), sql.int(...)] y consultas FTS5 por prefijo (term*)',
    response: 'Vec<DocInfo>, Vec<IdRow>, Vec<ChunkDetailRow> o SettingRow',
    errors: ['sql.Error propagado y traducido a JSON 500 en server.blood'],
    sender: 'store.blood', receiver: 'bloodrag.db (sql.sqlite.Open / Memory)'
  },
  'ef-cli-srv': {
    protocol: 'Arranque en proceso · main.blood',
    endpoint: 'provide { Host, DnsLookup, ClientFetch, sql.sqlite.Open, App.Rag } { http.serve_with(...) }',
    request: 'Args CLI: --port 8080 --db bloodrag.db --dir <carpeta> --lan',
    response: 'Servidor HTTP escuchando en 127.0.0.1:8080 (o 0.0.0.0 con --lan)',
    errors: ['Puerto inválido (exit 2) · Puerto en uso o error de BD (exit 1)'],
    sender: 'main.blood', receiver: 'server.blood (App.Rag)'
  }
};

/**
 * Sobrescrituras específicas según el camino seleccionado arriba.
 */
window.MapaArq.FLOW_EDGE_CONTRACTS = {
  'elegir-carpeta': {
    'e-web-srv': {
      endpoint: '1° POST /api/pick-dir  →  2° POST /api/index-dir',
      request: '{ "dir": "C:\\Users\\HP\\Desktop\\LORENZO\\Diseño_sistemas\\Diseño de Sistemas" }',
      response: '200 OK → IngestSummary { indexed: 10, skipped: 0, failed: 0, total_chunks: 268, files: [...] }'
    }
  },
  'subir-archivo': {
    'e-web-srv': {
      endpoint: 'POST /api/upload?name=Unidad%201.pdf',
      headers: ['Body binario crudo (ArrayBuffer, límite de ruta 32 MiB)'],
      request: 'Bytes crudos del .pdf, .txt o .md',
      response: '200 OK → IngestFileResult { name, status: "indexed" | "skipped" | "empty", pages, chunks }'
    }
  },
  'buscar-directo': {
    'e-web-srv': {
      endpoint: 'POST /api/ask',
      request: '{ "question": "arquitectura patrones sistema", "top_k": 5, "use_ollama": false }',
      response: '200 OK → AskRes { search_us: 2080, ollama_used: false, used_overview: false, hits: [...] }'
    }
  },
  'preguntar-ia': {
    'e-web-srv': {
      endpoint: 'POST /api/ask',
      request: '{ "question": "¿Qué es la arquitectura de software?", "top_k": 5, "use_ollama": true, "ollama_url": "http://127.0.0.1:8081" }',
      response: '200 OK → AskRes { ollama_used: true, answer: "La arquitectura de software...", hits: [...] }'
    }
  },
  'pregunta-general': {
    'e-store-db': {
      endpoint: '1° FTS5 MATCH (0 filas)  →  2° SELECT ... FROM chunks WHERE chunk_idx <= 1 LIMIT ?',
      request: 'sample_overview_chunks(5) cuando no hubo coincidencias literales pero hay chunks indexados',
      response: 'Primeros fragmentos de cada documento con used_overview = true'
    }
  },
  'encender-ia': {
    'e-web-srv': {
      endpoint: 'POST /api/ollama/start?url=http%3A%2F%2F127.0.0.1%3A8081',
      request: 'Sin body (url por query param)',
      response: '200 OK (~4.8 s) → { ok: true, models: ["qwen2.5-1.5b-instruct-q4_k_m.gguf"], message: "IA local lista." }'
    }
  },
  'apagar-ia': {
    'e-web-srv': {
      endpoint: 'POST /api/ollama/stop',
      request: 'Sin body',
      response: '200 OK → { ok: true, message: "IA local detenida (RAM liberada)." }'
    }
  },
  'gestionar-docs': {
    'e-web-srv': {
      endpoint: 'GET /api/docs  |  DELETE /api/docs/{id}  |  DELETE /api/docs',
      request: 'ID numérico en path o sin body para listar/vaciar todo',
      response: 'DocsListRes { docs[], total_chunks, active_dir } · DeleteRes { deleted } · ClearRes { cleared }'
    }
  }
};
