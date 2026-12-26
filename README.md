# BloodRAG

**Buscador local de documentos y RAG 100% offline escrito en [Blood](https://github.com/anomalyco/blood).**

Un único ejecutable nativo (~7.8 MB) sin Python, sin Node.js, sin Docker y sin subir tus archivos a la nube. Extrae texto de PDFs página por página, los indexa en una base local SQLite con FTS5 y ofrece una interfaz web local minimalista con soporte opcional para un modelo de IA liviano corriendo en tu propia PC (`llama-server` u Ollama).

---

## Características principales

- **Un solo binario nativo (`bloodrag.exe`, ~7.8 MB):** incluye servidor HTTP, cliente HTTP, base SQLite embebida (`bsqlite`), parser de PDF y la interfaz web completa.
- **Extractor nativo de PDFs modernos (`pdf_extract.blood`):** construido sobre `pkg/pdf` con soporte para fuentes Type0 (`Identity-H`), tablas `/ToUnicode` CMap (tildes y `ñ` en UTF-8), WinAnsi y Form XObjects — compatible con PDFs exportados desde Google Slides, PowerPoint, Word y LaTeX. También indexa `.txt` y `.md`.
- **Búsqueda instantánea en SQLite FTS5:** divide cada página en fragmentos UTF-8 con solapamiento, deduplica archivos sin cambios mediante hash **BLAKE3** y responde búsquedas en milisegundos con archivo y número de página exactos.
- **Selector nativo de carpetas en Windows:** botón *"Elegir carpeta"* desde la web que abre el explorador de Windows, guarda la carpeta activa en SQLite y permite re-indexar cambios en un clic (o arrastrar archivos sueltos).
- **IA local opcional (~1.1 GB total, 100% offline):**
  - Integra `llama-server.exe` (`llama.cpp`) + un modelo compacto como **`Qwen2.5-1.5B-Instruct` (`Q4_K_M`, ~1.04 GB)** con botones **"Encender IA"** y **"Apagar"** (para liberar RAM cuando no la usas).
  - Compatible también con **Ollama**, **LM Studio** o cualquier endpoint OpenAI-compatible (`/v1/chat/completions` y `/api/generate`).
- **Interfaz web embebida sin dependencias:** HTML, CSS y JavaScript puro servidos directamente desde el ejecutable (estética editorial limpia de escritorio, atajo `/` para ir al buscador).
- **Tests en memoria sin tocar disco:** suite de pruebas unitarias e integración usando `sql.sqlite.Memory`, `std.sys.MemFs`, `http.Client.Stub` y un PDF generado en memoria.

---

## Rendimiento real medido (Windows x86-64)

Probado sobre una carpeta real de **10 PDFs universitarios (268 páginas, ~19 MB)** en una laptop AMD Ryzen 5 3500U:

| Operación | Resultado medido |
|---|---|
| Tamaño del ejecutable release (`bloodrag.exe`) | **7.8 MB** |
| Indexación completa de 10 PDFs (268 páginas) | **1.24 s** |
| Búsqueda local SQLite FTS5 | **2 – 14 ms** |
| Arranque de IA local (`Qwen2.5-1.5B` en CPU AVX2) | **~4.8 s** |
| Redacción de respuesta RAG local (100% offline) | **~12 – 18 s** |

---

## Estructura del proyecto

| Archivo | Responsabilidad |
|---|---|
| `main.blood` | Punto de entrada CLI (`--port`, `--db`, `--dir`, `--lan`, `--help`) y wiring de servicios. |
| `pdf_extract.blood` | Extractor nativo de texto por página para PDFs (CMaps `/ToUnicode`, Type0, Form XObjects). |
| `store.blood` | Esquema SQLite + FTS5, chunking UTF-8, hash BLAKE3, ingesta recursiva y ranking. |
| `ollama.blood` | Cliente HTTP para `llama-server` (`/v1/chat/completions`) y Ollama (`/api/generate`), arranque/apagado de IA local. |
| `server.blood` | API REST local (`http.App`: `/`, `/api/docs`, `/api/upload`, `/api/index-dir`, `/api/pick-dir`, `/api/ask`, `/api/ollama/*`). |
| `ui.blood` | Interfaz web (HTML + CSS + JS) embebida como constante `INDEX_HTML`. |
| `store_tests.blood` / `server_tests.blood` | Tests automatizados en memoria (`blood test`). |
| `iniciar_bloodrag.bat` | Lanzador de doble clic en Windows (levanta el servidor y abre `http://127.0.0.1:8080`). |
| `package.blood` / `package.lock` | Manifiesto de dependencias y capacidades explícitas (`pdf`, `sql`, `sql.sqlite`, `http`). |

---

## Requisitos y compilación (Windows x86-64)

1. Instalar **Blood `v0.0.23`** ([guía oficial](https://github.com/anomalyco/blood)).
2. Tener **LLVM / Clang 16+** (`clang.exe` y `lld-link.exe` en `PATH`) y **Visual Studio C++ Build Tools + Windows SDK**.
3. Compilar y verificar:

```powershell
blood pkg lock
blood check
blood lint
blood test
blood build -o bloodrag.exe
```

---

## Uso rápido

### Opción 1: Doble clic (Windows)
Ejecuta **`iniciar_bloodrag.bat`**. Levanta `bloodrag.exe` en `http://127.0.0.1:8080` y abre el navegador automáticamente. Cerrar la ventana (o pulsar `Ctrl+C`) detiene el servidor.

### Opción 2: Consola
```powershell
# Arrancar en http://127.0.0.1:8080
.\bloodrag.exe

# Arrancar indexando una carpeta al inicio
.\bloodrag.exe --dir "C:\ruta\a\tus\pdfs" --port 8080

# Compartirlo en la red local de una oficina (0.0.0.0)
.\bloodrag.exe --lan --port 8080 --db oficina.db
```

---

## Configurar la IA local liviana (opcional, ~1.1 GB)

El repositorio excluye los binarios y modelos pesados en `.gitignore`. Para activar el botón **"Encender IA"** sin instalar Ollama (~5–7 GB):

1. Crea una carpeta `llm/` junto a `bloodrag.exe`.
2. Descarga el release de Windows x64 de **[llama.cpp](https://github.com/ggml-org/llama.cpp/releases)** (`llama-*-bin-win-cpu-x64.zip` o `vulkan-x64.zip`) y copia `llama-server.exe` junto con sus `.dll` dentro de `llm/`.
3. Descarga un modelo GGUF compacto dentro de `llm/`, por ejemplo:
   - [`qwen2.5-1.5b-instruct-q4_k_m.gguf`](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) (~1.04 GB, excelente en español y liviano en CPU).
4. En la interfaz web, selecciona **"Con IA local"** y pulsa **"Encender IA"**.

> **¿Ya usas Ollama o LM Studio?** No hace falta crear la carpeta `llm/`. En la web abre **Con IA local → Ajustes**, cambia la URL (por ejemplo `http://127.0.0.1:11434`) y el nombre del modelo, y pulsa **Comprobar**.

---

## Limitaciones actuales

- **PDFs escaneados (solo imagen):** `pdf_extract.blood` extrae texto embebido real; no incluye OCR sobre imágenes escaneadas (los archivos sin capa de texto se reportan como aviso).
- **Estado de Blood:** el lenguaje Blood (`v0.0.23`) está en **pre-alfa** y puede cambiar sintaxis/APIs antes de `1.0`. Este proyecto está pensado como prototipo/herramienta local y de aprendizaje, no para producción crítica expuesta a internet.

## Licencia

MIT
