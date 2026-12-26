window.MapaArq = window.MapaArq || {};

/**
 * Guía operativa de supervivencia ("Día 1", invariantes y debugging por bloque).
 * Alimenta la pestaña Día 1, las fichas "Ojo / Si falla", Ctrl+K y el generador de Prompt IA.
 */
window.MapaArq.OPS = {
  quickstart: {
    runCmd: 'iniciar_bloodrag.bat   # o: .\\bloodrag.exe --port 8080 --db bloodrag.db',
    testCmd: 'blood check; blood lint; blood test',
    extraCmds: [
      { label: 'Compilar binario nativo (.exe)', cmd: 'blood build -o bloodrag.exe' },
      { label: 'Exponer en red de oficina (LAN)', cmd: '.\\bloodrag.exe --lan --port 8080' }
    ],
    envVars: [
      { name: '--port <N>', desc: 'Puerto HTTP local (por defecto 8080).' },
      { name: '--db <ruta>', desc: 'Archivo SQLite embebido (por defecto bloodrag.db).' },
      { name: '--dir <carpeta>', desc: 'Indexa automáticamente esa carpeta al arrancar.' },
      { name: '--lan', desc: 'Escucha en 0.0.0.0 para acceso desde otra PC en la red local.' },
      { name: 'llm/', desc: 'Carpeta opcional (excluida de Git) con llama-server.exe y *.gguf.' }
    ],
    criticalFlows: [
      { flowId: 'elegir-carpeta', why: 'Pipeline completo de ingesta: Windows dialog → disco → PDF Unicode → BLAKE3 → SQLite FTS5.' },
      { flowId: 'buscar-directo', why: 'Camino caliente de lectura (2–14 ms): limpieza stopwords → FTS5 AND/OR → ranking.' },
      { flowId: 'preguntar-ia', why: 'Flujo RAG offline completo: SQLite top chunks → prompt acotado → Qwen 1.5B (:8081).' }
    ]
  },

  invariants: [
    'Nunca usar AND/OR literales ni bm25() dentro de FTS5 MATCH en bsqlite v0.0.23 (devuelve Error.Usage); usar prefijos separados por espacio y rankear en Blood.',
    'Nunca lanzar llama-server.exe con Start-Process directo: Blood cierra el Job Object de Windows y mata hijos; usar siempre WMI Win32_Process.Create.',
    'Mantener chunks_fts sincronizado 1 a 1 con chunks por rowid en cada insert, reemplazo y borrado.',
    'No usar pkg/pdf.extract_all_text para PDFs reales: rechaza fuentes Type0 /ToUnicode; pasar siempre por pdf_extract.blood.'
  ],

  blockNotes: {
    'motor-store': {
      testCmd: 'blood test',
      rules: [
        'Respetar floor_char_boundary al cortar chunks UTF-8 (tildes/ñ rompen si se corta a mitad de carácter).',
        'Si FTS5 AND devuelve 0 hits, siempre hacer fallback OR y luego sample_overview_chunks para preguntas amplias.'
      ],
      debug: [
        { symptom: 'Error sql.Error (tag 1) o Error.Usage en búsqueda', where: 'store.blood:590 (run_fts_ids)', fix: 'Revisar que fts_expr solo tenga términos prefijo term* sin operadores AND/OR ni puntuación.' },
        { symptom: '0 resultados en preguntas tipo "de qué trata"', where: 'store.blood:672 (sample_overview_chunks)', fix: 'Verificar que haya chunks con chunk_idx <= 1 y que handle_ask active used_overview.' }
      ]
    },
    'extractor-pdf': {
      testCmd: 'blood test',
      rules: [
        'Decodificar siempre /ToUnicode CMap (bfchar y bfrange UTF-16BE) y recorrer Form XObjects (/Do).'
      ],
      debug: [
        { symptom: 'PDF indexado como "empty" (0 páginas con texto)', where: 'pdf_extract.blood:840', fix: 'Comprobar si el PDF es escaneado (solo imagen sin texto) o si usa un CMap especial en parse_tounicode_cmap.' }
      ]
    },
    'selector-win': {
      testCmd: 'blood test',
      rules: [
        'Lanzar llama-server.exe siempre con -ngl 0 -np 1 --no-warmup vía WMI ShowWindow=0 para evitar cuelgues de Vulkan en GPU integrada.'
      ],
      debug: [
        { symptom: 'llama-server arranca y muere al instante', where: 'ollama.blood:352 (start_ollama_service)', fix: 'Confirmar que se usa Win32_Process.Create y que existen llm\\llama-server.exe + un .gguf.' }
      ]
    },
    'servidor-http': {
      testCmd: 'blood test',
      rules: [
        'Sanitizar siempre ?name= en /api/upload para impedir path traversal y mantener tope de 32 MiB.'
      ],
      debug: [
        { symptom: '413 Payload Too Large al subir un PDF', where: 'server.blood:305 (App.Rag)', fix: 'El límite por archivo es 32 MiB; para archivos más grandes usar indexado de carpeta local.' }
      ]
    },
    'cliente-llm': {
      testCmd: 'blood test',
      rules: [
        'Acotar a los 3 mejores fragmentos (≤520 bytes c/u) para mantener latencia <20 s en CPU AVX2.',
        'Si falla /v1/chat/completions con 404, caer automáticamente a /api/generate (compatibilidad Ollama).'
      ],
      debug: [
        { symptom: 'IA tarda mucho o devuelve Connection refused', where: 'ollama.blood:114 (ask_via_openai_chat)', fix: 'Verificar que llama-server esté encendido en :8081 (/health -> 200) usando el botón Encender IA.' }
      ]
    },
    'sqlite-db': {
      testCmd: 'blood test',
      rules: [
        'Al borrar un documento, eliminar primero los rowids de chunks_fts, luego chunks y por último docs.'
      ],
      debug: [
        { symptom: 'Resultados duplicados o fantasma tras borrar un PDF', where: 'store.blood:267 (delete_doc_chunks)', fix: 'Asegurar que se borren los rowid en chunks_fts antes de borrar filas de chunks.' }
      ]
    }
  }
};
