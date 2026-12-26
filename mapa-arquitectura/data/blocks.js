window.MapaArq = window.MapaArq || {};

/**
 * Nivel 1: 9 bloques principales de BloodRAG en grilla fija 4x3 (0 scroll, 0 cruces).
 * kind: 'app' | 'proxy' | 'db' | 'infra'
 */
window.MapaArq.BLOCKS = [
  {
    id: 'arranque-cli',
    col: 1,
    row: 1,
    kind: 'infra',
    color: '#b45309',
    badge: 'Windows · CLI',
    title: 'Arranque y CLI',
    summary: 'Lanza bloodrag.exe desde doble clic o consola, lee flags (--port, --db, --dir, --lan) y conecta servicios.',
    foot: 'iniciar_bloodrag.bat · main.blood'
  },
  {
    id: 'interfaz-web',
    col: 2,
    row: 1,
    kind: 'proxy',
    color: '#9b2218',
    badge: 'HTML/CSS/JS embebido',
    title: 'Interfaz Editorial',
    summary: 'Web 100% offline servida desde el .exe: elige carpetas, arrastra PDFs, busca en ms y enciende la IA.',
    foot: 'ui.blood · http://127.0.0.1:8080'
  },
  {
    id: 'carpeta-pdfs',
    col: 3,
    row: 1,
    kind: 'db',
    color: '#ca8a04',
    badge: 'Sistema de archivos',
    title: 'Carpeta de Documentos',
    summary: 'Archivos .pdf, .txt y .md en tu PC leídos de forma recursiva mediante std.sys.Fs sin subir a la nube.',
    foot: 'Hasta 12 niveles · 100% local'
  },
  {
    id: 'selector-win',
    col: 1,
    row: 2,
    kind: 'infra',
    color: '#7c3aed',
    badge: 'PowerShell · WMI',
    title: 'Puente Windows',
    summary: 'Abre el diálogo nativo de carpetas y lanza o detiene llama-server fuera del Job Object de Windows.',
    foot: 'FolderBrowserDialog · Win32_Process'
  },
  {
    id: 'servidor-http',
    col: 2,
    row: 2,
    kind: 'app',
    color: '#2563eb',
    badge: 'Blood · pkg/http',
    title: 'Servidor API REST',
    summary: 'Layer App.Rag en puerto 8080: sirve la UI, recibe subidas de hasta 32 MiB y coordina índice e IA.',
    foot: 'server.blood · 11 rutas HTTP'
  },
  {
    id: 'motor-store',
    col: 3,
    row: 2,
    kind: 'app',
    color: '#0f766e',
    badge: 'Blood · FTS5 + BLAKE3',
    title: 'Motor de Índice',
    summary: 'Trocea texto en chunks UTF-8, evita duplicados por hash BLAKE3, busca con FTS5 y rankea resultados.',
    foot: 'store.blood · fallback vista general'
  },
  {
    id: 'extractor-pdf',
    col: 4,
    row: 2,
    kind: 'app',
    color: '#15803d',
    badge: 'Blood · pkg/pdf',
    title: 'Extractor PDF Unicode',
    summary: 'Lee PDFs modernos página por página: CMaps /ToUnicode, fuentes Type0 Identity-H y Form XObjects.',
    foot: 'pdf_extract.blood · 268 págs. en 1.2 s'
  },
  {
    id: 'motor-ia',
    col: 1,
    row: 3,
    kind: 'infra',
    color: '#6d28d9',
    badge: 'llama.cpp · :8081',
    title: 'IA Local (Qwen 1.5B)',
    summary: 'Servidor llama-server.exe en CPU AVX2 con Qwen2.5-1.5B Q4_K_M (~1.1 GB total) u Ollama externo.',
    foot: 'llm/ · 100% offline · ~4.8 s arranque'
  },
  {
    id: 'cliente-llm',
    col: 2,
    row: 3,
    kind: 'app',
    color: '#ea580c',
    badge: 'Blood · http.Client',
    title: 'Puente de IA Local',
    summary: 'Arma el prompt con citas [Archivo, pág. N], consulta /v1/chat/completions o /api/generate y gestiona ciclo.',
    foot: 'ollama.blood · Encender / Apagar'
  },
  {
    id: 'sqlite-db',
    col: 3,
    row: 3,
    kind: 'db',
    color: '#1d4ed8',
    badge: 'bsqlite · embebida',
    title: 'Base SQLite + FTS5',
    summary: 'Archivo local bloodrag.db dentro del mismo proceso: guarda documentos, fragmentos, FTS5 y carpeta activa.',
    foot: 'pkg/sql + sql.sqlite · sin servidor'
  }
];
