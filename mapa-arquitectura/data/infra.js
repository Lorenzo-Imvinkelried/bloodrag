window.MapaArq = window.MapaArq || {};

/**
 * Vista secundaria en 4 pasos: requisitos, verificación/compilación, arranque y puertos locales.
 */
window.MapaArq.INFRA_VIEW = {
  banner: 'Requisitos para compilar: Blood v0.0.23, LLVM/Clang 16+ (lld-link) y Visual Studio C++ Build Tools + Windows SDK. Para ejecutar solo hace falta bloodrag.exe (7.8 MB) y opcionalmente llm/ (~1.1 GB).',
  stages: [
    {
      step: '1',
      title: 'Dependencias y permisos',
      color: '#7c3aed',
      kind: 'flow',
      cards: [
        {
          title: 'Manifiesto con capacidades',
          tag: 'package.blood + package.lock',
          desc: 'Declara 4 paquetes oficiales de Blood (pdf, sql, sql.sqlite, http) y sus grants explícitos (.Clock, .Fs, .Net, .Process, .Random, .Scheduler).'
        },
        {
          title: 'IA local opcional fuera de Git',
          tag: 'llm/ (~1.1 GB, en .gitignore)',
          desc: 'Contiene llama-server.exe (llama.cpp b13721) y qwen2.5-1.5b-instruct-q4_k_m.gguf (1.04 GB); no hace falta Ollama (~6 GB).'
        }
      ],
      note: 'blood pkg lock bloquea las 9 dependencias transitivas verificadas.'
    },
    {
      step: '2',
      title: 'Verifica, testea y compila',
      color: '#2563eb',
      kind: 'builds',
      intro: 'Un solo CLI (blood) chequea tipos/ownership, lint, tests en memoria y compila el binario nativo:',
      items: [
        { blockId: 'motor-store',   name: 'blood check + blood lint', metric: '0 findings', desc: 'Ownership zero-RC, efectos needs/fails y chequeo de clones' },
        { blockId: 'sqlite-db',     name: 'store_tests.blood',        metric: '6 tests OK', desc: 'Chunking UTF-8, PDF real, FTS5, BLAKE3, MemFs y stub LLM' },
        { blockId: 'servidor-http', name: 'server_tests.blood',       metric: '1 suite E2E', desc: 'http.call sobre 8 flujos REST sin abrir puertos ni archivos' },
        { blockId: 'arranque-cli',  name: 'blood build -o bloodrag.exe', metric: '7.8 MB', desc: 'Ejecutable nativo Windows x64 optimizado con UI embebida' }
      ],
      note: 'Tocá cualquier bloque para inspeccionar sus archivos .blood reales.'
    },
    {
      step: '3',
      title: 'Arranque en orden',
      color: '#ea580c',
      kind: 'boot',
      tiers: [
        {
          label: '1° Doble clic en iniciar_bloodrag.bat',
          hint: 'Levanta bloodrag.exe y abre el navegador tras 1 s',
          members: [
            { blockId: 'arranque-cli',  label: 'iniciar_bloodrag.bat' },
            { blockId: 'servidor-http', label: 'bloodrag.exe :8080' }
          ]
        },
        {
          label: '2° Base embebida y UI listas al instante',
          hint: 'init_schema() crea bloodrag.db en el mismo proceso',
          members: [
            { blockId: 'sqlite-db',    label: '💾 bloodrag.db' },
            { blockId: 'interfaz-web', label: 'UI :8080' }
          ]
        },
        {
          label: '3° IA local bajo demanda (opcional)',
          hint: 'Solo consume RAM cuando pulsás "Encender IA"',
          members: [
            { blockId: 'selector-win', label: 'Win32_Process' },
            { blockId: 'motor-ia',     label: 'llama-server :8081' }
          ]
        }
      ],
      waitText: 'Solo cuando encendés la IA (~4.8 s)'
    },
    {
      step: '4',
      title: 'Puertos y privacidad',
      color: '#15803d',
      kind: 'access',
      zones: [
        {
          tone: 'public',
          title: '🌐 Interfaz web local',
          items: [
            { blockId: 'interfaz-web', text: 'http://127.0.0.1:8080 → Interfaz BloodRAG' },
            { blockId: 'arranque-cli', text: 'Con --lan escucha en 0.0.0.0:8080 (red de oficina)' }
          ]
        },
        {
          tone: 'internal',
          title: '🤖 API de inferencia local',
          desc: 'llama-server escucha solo en 127.0.0.1:8081 (/v1/chat/completions, /v1/models, /health); compatible con Ollama (:11434).'
        },
        {
          tone: 'private',
          title: '🔒 100% offline y privado',
          list: [
            'Ningún PDF ni consulta sale de tu PC',
            'bloodrag.db y llm/ están excluidos en .gitignore',
            'Botón "Apagar" libera la RAM de Qwen 1.5B al terminar'
          ]
        }
      ]
    }
  ]
};
