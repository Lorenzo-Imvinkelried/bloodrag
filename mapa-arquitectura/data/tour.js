window.MapaArq = window.MapaArq || {};

/**
 * Recorrido guiado del ciclo completo de BloodRAG (6 pasos).
 */
window.MapaArq.TOUR = [
  {
    step: 1,
    title: '1. Doble clic en iniciar_bloodrag.bat',
    text: 'El .bat ejecuta bloodrag.exe (un único binario de 7.8 MB), inicializa bloodrag.db y abre automáticamente la interfaz editorial en http://127.0.0.1:8080.',
    nodes: ['arranque-cli', 'interfaz-web', 'servidor-http'],
    edges: ['e-cli-web', 'e-web-srv']
  },
  {
    step: 2,
    title: '2. Elegís tu carpeta de PDFs en Windows',
    text: 'Al tocar "Elegir carpeta", server.blood abre el selector nativo de Windows vía PowerShell y guarda la ruta elegida como active_dir.',
    nodes: ['interfaz-web', 'servidor-http', 'selector-win'],
    edges: ['e-web-srv', 'e-srv-win']
  },
  {
    step: 3,
    title: '3. Extracción nativa de PDFs Unicode',
    text: 'store.blood recorre la carpeta (std.sys.Fs), saltea archivos sin cambios por hash BLAKE3 y pdf_extract.blood extrae cada página con soporte /ToUnicode.',
    nodes: ['motor-store', 'carpeta-pdfs', 'extractor-pdf'],
    edges: ['e-store-fs', 'e-store-pdf']
  },
  {
    step: 4,
    title: '4. Índice local SQLite + FTS5',
    text: 'Cada página se corta en chunks UTF-8 con solapamiento y se persiste en bloodrag.db (docs, chunks y tabla virtual chunks_fts).',
    nodes: ['motor-store', 'sqlite-db'],
    edges: ['e-store-db']
  },
  {
    step: 5,
    title: '5. Búsqueda instantánea en milisegundos',
    text: 'Al escribir una pregunta, FTS5 encuentra los fragmentos más relevantes en ~2–14 ms (con fallback de vista general para preguntas amplias como "de qué trata").',
    nodes: ['interfaz-web', 'servidor-http', 'motor-store', 'sqlite-db'],
    edges: ['e-web-srv', 'e-srv-store', 'e-store-db']
  },
  {
    step: 6,
    title: '6. IA local opcional 100% offline',
    text: 'Al activar "Con IA local" y pulsar "Encender IA", Win32_Process lanza llama-server + Qwen2.5-1.5B (~4.8 s) y redacta respuestas citando [Archivo, pág. N].',
    nodes: ['servidor-http', 'cliente-llm', 'selector-win', 'motor-ia'],
    edges: ['e-srv-llm', 'e-win-ia', 'e-llm-ia']
  }
];
