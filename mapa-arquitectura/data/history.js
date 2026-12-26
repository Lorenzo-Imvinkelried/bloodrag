window.MapaArq = window.MapaArq || {};

/**
 * Evolución real del repositorio BloodRAG (8 commits modulares en main).
 */
window.MapaArq.HISTORY = [
  { stage: 'Base',     step: 1, title: 'Manifiesto Blood y capacidades',        created: ['package.blood', 'package.lock', '.gitignore', 'AGENTS.md'], edited: [] },
  { stage: 'PDF',      step: 2, title: 'Extractor nativo /ToUnicode y XObject', created: ['pdf_extract.blood'], edited: [] },
  { stage: 'Motor',    step: 3, title: 'SQLite FTS5, chunking UTF-8 y BLAKE3',  created: ['store.blood'], edited: [] },
  { stage: 'IA Local', step: 4, title: 'Cliente llama-server / Ollama + WMI',   created: ['ollama.blood'], edited: [] },
  { stage: 'UI',       step: 5, title: 'Interfaz editorial papel/tinta',        created: ['ui.blood'], edited: [] },
  { stage: 'Servidor', step: 6, title: 'API REST, selector Windows y .bat',     created: ['server.blood', 'main.blood', 'iniciar_bloodrag.bat'], edited: [] },
  { stage: 'Tests',    step: 7, title: 'Tests en memoria (MemFs + Stub HTTP)',  created: ['store_tests.blood', 'server_tests.blood'], edited: [] },
  { stage: 'Docs',     step: 8, title: 'README con guía y benchmarks reales',   created: ['README.md'], edited: [] }
];
