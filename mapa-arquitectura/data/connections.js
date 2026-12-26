window.MapaArq = window.MapaArq || {};

/**
 * Flechas base entre bloques de Nivel 1 (100% ortogonales y adyacentes, sin cruces).
 */
window.MapaArq.CONNECTIONS = [
  { id: 'e-cli-web',   from: 'arranque-cli',  to: 'interfaz-web',  label: 'abre localhost:8080',     route: 'h' },
  { id: 'e-web-srv',   from: 'interfaz-web',  to: 'servidor-http', label: 'envía consultas y PDFs',  route: 'v' },
  { id: 'e-srv-win',   from: 'servidor-http', to: 'selector-win',  label: 'abre diálogo carpeta',    route: 'h-left' },
  { id: 'e-win-ia',    from: 'selector-win',  to: 'motor-ia',      label: 'lanza / detiene proceso', route: 'v' },
  { id: 'e-srv-store', from: 'servidor-http', to: 'motor-store',   label: 'indexa, busca o borra',   route: 'h' },
  { id: 'e-srv-llm',   from: 'servidor-http', to: 'cliente-llm',   label: 'pide síntesis o control', route: 'v' },
  { id: 'e-llm-ia',    from: 'cliente-llm',   to: 'motor-ia',      label: 'chat / health HTTP',      route: 'h-left' },
  { id: 'e-store-fs',  from: 'motor-store',   to: 'carpeta-pdfs',  label: 'lee archivos locales',    route: 'v-up' },
  { id: 'e-store-pdf', from: 'motor-store',   to: 'extractor-pdf', label: 'extrae texto por pág.',   route: 'h' },
  { id: 'e-store-db',  from: 'motor-store',   to: 'sqlite-db',     label: 'guarda y busca FTS5',     route: 'v' }
];
