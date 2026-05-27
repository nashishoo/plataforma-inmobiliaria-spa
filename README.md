# 🏡 Plataforma Inmobiliaria SPA — Sitio Estático de Alto Rendimiento

Aplicación web de página única (SPA) orientada a datos, diseñada para la promoción y venta de propiedades inmobiliarias. El sistema renderiza dinámicamente un catálogo completo de propiedades a partir de una base de datos local en JavaScript, sin depender de servidores backend, frameworks pesados ni procesos de compilación.

Toda la lógica de presentación, filtrado, búsqueda y navegación se ejecuta exclusivamente en el navegador del cliente, lo que garantiza tiempos de carga ultrarrápidos y compatibilidad total con cualquier servicio de hosting estático.

---

## 🧱 Stack Tecnológico

| Capa | Tecnología | Versión / Detalle |
|---|---|---|
| **Estructura** | HTML5 | Semántico, SEO optimizado |
| **Estilos** | CSS3 | Custom properties, Flexbox, Grid, Glassmorphism |
| **Lógica** | JavaScript ES6+ | Módulos nativos (`type="module"`) |
| **Carrusel** | Swiper.js | v8.4.7 — Galería de imágenes en modales |
| **Animaciones de Scroll** | ScrollReveal.js | v4.0.9 — Transiciones al hacer scroll |
| **Iconografía** | Boxicons | v2.1.2 — Íconos vectoriales vía CDN |
| **Tipografía** | Google Fonts | Poppins (body) + Playfair Display (títulos) |
| **Contenedorización** | Docker + Nginx | Alpine — Deploy en cloud sin configuración |

> **Sin bundler, sin transpilador, sin `npm install`.** El proyecto funciona copiando archivos directamente a cualquier servidor web.

---

## ⚙️ Cómo Funciona

La aplicación sigue un modelo de **renderizado dinámico del lado del cliente** (CSR). El HTML define la estructura base y los contenedores vacíos; JavaScript se encarga de inyectar todo el contenido de propiedades en tiempo de ejecución a partir de un arreglo de objetos exportado como módulo ES6.

### Flujo de Datos

```
┌──────────────────┐       ┌──────────────────┐       ┌─────────────────┐
│  properties.js   │──────▶│    main.js       │──────▶│   index.html    │
│  (Base de datos  │ read  │  (Orquestador    │render │  (Contenedores  │
│   local ES6)     │       │   DOM + lógica)  │       │   vacíos)       │
└──────────────────┘       └──────────────────┘       └─────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    ▼              ▼              ▼
              ┌──────────┐  ┌──────────┐  ┌──────────┐
              │ Filtros  │  │  Modal   │  │ WhatsApp │
              │ (Search) │  │ (Swiper) │  │ (Outflow)│
              └──────────┘  └──────────┘  └──────────┘
```

### Punto de Entrada Único

| Archivo | Ruta | Descripción |
|---|---|---|
| `index.html` | `/` | Página pública con hero, catálogo, nosotros, contacto y footer |

No existe panel de administración. Los datos se gestionan editando directamente el archivo `properties.js`.

---

## 🎨 Características de la Landing Page

### Interfaz Visual
- **Hero inmersivo** con imagen de fondo WebP, efecto Ken Burns (zoom sutil animado) y overlay degradado translúcido para legibilidad del texto.
- **Navbar flotante tipo píldora** con efecto glassmorphism, transición de fondo transparente a blanco opaco al hacer scroll, y menú móvil desplegable con animaciones suaves.
- **Catálogo de propiedades** con tarjetas que incluyen imagen con zoom hover, badges de tipo (Parcela / Casa / Terreno), estado (En Venta / Vendido), precio, ubicación y especificaciones técnicas destacadas con iconografía contextual.
- **Modal detallado** con carrusel de imágenes (Swiper), especificaciones técnicas, descripción completa, reproductor de video YouTube embebido, y botones de acción (WhatsApp, descargar plano PDF, ver mapa en Google Maps).
- **Animaciones de scroll** escalonadas con ScrollReveal en todos los elementos principales.
- **Botón flotante de scroll-up** con aparición animada después de 350px de desplazamiento.

### Buscador y Filtros
- **Barra de búsqueda en tiempo real** con debounce de 250ms que filtra por nombre, descripción y ubicación.
- **Dropdown de filtro por tipo**: Todos / Parcelas / Casas / Terrenos.
- **Contador de resultados** dinámico que se actualiza con cada interacción.
- **Ordenamiento automático**: Propiedades disponibles primero, vendidas al final con opacidad reducida.

### Formulario de Contacto
- Validación de campos requeridos del lado del cliente.
- Interceptación del envío para generar un **deep link de WhatsApp** con mensaje pre-formateado que incluye nombre, email y consulta del visitante.

### SEO Implementado
- Meta tags: description, keywords, author.
- Jerarquía semántica estricta: un único `<h1>`, secuencia `<h2>`/`<h3>`, elemento `<main>`.
- Favicon personalizado.

---

## 🗄️ Base de Datos Local (`properties.js`)

El estado de la aplicación vive en un arreglo exportado como módulo ES6. Cada objeto sigue un esquema estricto:

```javascript
{
    id: string,              // Identificador único (ej: "llanos", "pirkas")
    title: string,           // Nombre del proyecto
    type: string,            // "parcela" | "casa" | "terreno"
    price: string,           // Precio formateado (ej: "$45.000.000")
    locationShort: string,   // Ubicación breve para tarjetas
    description: string,     // Texto descriptivo largo para el modal
    features: string[],      // Lista de especificaciones técnicas
    images: string[],        // Rutas relativas a imágenes locales
    mapLink: string,         // URL de Google Maps (embed o link directo)
    brochureLink: string,    // Ruta a PDF de plano arquitectónico
    videoLink: string,       // URL de YouTube embed
    status: string           // "available" | "sold"
}
```

| Campo | Uso en la interfaz |
|---|---|
| `images[]` | Carrusel Swiper en el modal + miniatura en la tarjeta |
| `features[]` | Tags en el modal + los 3 primeros se muestran en la tarjeta con íconos contextuales |
| `brochureLink` | Botón "Descargar Plano" (se oculta si está vacío) |
| `mapLink` | Botón "Ver Mapa" (se oculta si está vacío) |
| `videoLink` | Reproductor YouTube embebido (se oculta si está vacío) |
| `status` | Controla badge visual y orden de aparición |

Para agregar, editar o eliminar propiedades, basta con modificar este archivo y subir la nueva versión al servidor.

---

## 🧩 Implementaciones Técnicas Clave

### Debounce en Búsqueda en Tiempo Real
Para mantener la fluidez visual a 60 FPS durante la escritura, el input de búsqueda utiliza un debounce de 250ms que evita re-renderizados excesivos del DOM:

```javascript
let searchTimeout;
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        currentSearch = searchInput.value;
        renderProperties();
    }, 250);
});
```

### Badges Contextuales con Análisis de Strings
Al renderizar cada tarjeta, el sistema analiza el texto de las primeras 3 especificaciones y asigna íconos de forma inteligente:
- **Superficie** (contiene "m2", "mt2", "area") → ícono de medición `bx-area`
- **Legal** (contiene "rol") → ícono de documento `bx-file`
- **Servicios** (contiene "agua", "luz", "urbanizado") → ícono de servicios `bx-plug`
- **Otros** → ícono genérico de check `bx-check-circle`

### Ciclo de Vida del Modal
- **Apertura**: Se busca la propiedad por `id` en el arreglo, se inyecta el HTML dinámico, se instancia Swiper con `observer: true` (necesario para calcular dimensiones en contenedores que transicionan de `hidden` a `visible`), y se carga el iframe de YouTube condicionalmente.
- **Cierre**: Se destruye el `src` del iframe de YouTube para cortar inmediatamente la reproducción de audio/video y la descarga de red. Se restaura el scroll del `<body>`.
- **Accesibilidad**: El modal se cierra con `Escape`, clic fuera del contenido, o botón de cierre.

### Scroll Spy y Navbar Reactiva
- Un listener de scroll evalúa la posición vertical contra las coordenadas de cada `<section>` y actualiza la clase `active-link` en el enlace correspondiente del menú.
- Al superar los 50px de scroll, el header transiciona de un fondo translúcido oscuro a un fondo blanco con blur, cambiando también el color del texto y del logo.

### Scroll Suave con Offset
Todos los anchor links internos (`href="#seccion"`) interceptan el comportamiento nativo y aplican un desplazamiento suave con un offset de `-100px` para compensar la altura de la navbar flotante fija.

---

## 📂 Estructura del Proyecto

```
├── README.md                    # Esta documentación
│
└── v2/                          # Directorio raíz del sitio web
    ├── index.html               # Punto de entrada: estructura HTML, meta tags, SEO
    ├── Dockerfile               # Contenedor Nginx Alpine para deploy en cloud
    │
    └── assets/
        ├── css/
        │   ├── styles.v3.css    # Sistema de diseño completo (~1280 líneas)
        │   │                    #   → Variables CSS (paleta Navy & Gold)
        │   │                    #   → Glassmorphism navbar
        │   │                    #   → Grid responsivo de tarjetas
        │   │                    #   → Modal con layout de 2 columnas
        │   │                    #   → Footer premium de 4 columnas
        │   │                    #   → Media queries (768px, 900px, 1024px)
        │   ├── styles.v2.css    # Hoja de estilos legacy (respaldo)
        │   └── swiper-bundle.min.css
        │
        ├── js/
        │   ├── main.js          # Controlador principal (~396 líneas)
        │   │                    #   → Menú móvil toggle
        │   │                    #   → Motor de búsqueda con debounce
        │   │                    #   → Renderizado dinámico de tarjetas
        │   │                    #   → Motor de modal + Swiper + YouTube
        │   │                    #   → Scroll spy + header reactivo
        │   │                    #   → Formulario → WhatsApp outflow
        │   │                    #   → ScrollReveal init
        │   ├── properties.js    # Base de datos: 15 propiedades (~429 líneas)
        │   ├── scrollreveal.min.js
        │   └── swiper-bundle.min.js
        │
        ├── img/                 # Recursos visuales (~100+ archivos)
        │   ├── hero.webp        # Imagen de fondo del hero (WebP, 2.3 MB)
        │   ├── logoop1.png      # Logo para navbar
        │   ├── logoop3.png      # Logo para footer
        │   ├── llanos/          # Galería: Llanos del Aromo (7 fotos)
        │   ├── lomakarelia/     # Galería: Lomas de Karelia (7 fotos)
        │   ├── pirkaskarelia/   # Galería: Pirkas de Karelia (10 fotos)
        │   ├── maitenes/        # Galería: Maitenes de Cocalan
        │   ├── pulin/           # Galería: Pulin
        │   ├── refugiolago/     # Galería: Refugio del Lago
        │   ├── plallaqn/        # Galería: Plallauquén
        │   ├── staelisa/        # Galería: Santa Elisa
        │   ├── casa2/           # Galería: Casa Parcela
        │   ├── casa3/           # Galería: Casa Esperanza
        │   └── casaromos/       # Galería: Casa Aromo
        │
        └── planos/              # Planos arquitectónicos descargables (PDF)
            ├── planollanosdelaromo.pdf
            ├── planolomasdekarelia.pdf
            ├── planopirkasdekarelia.pdf
            ├── planomaitenescocalan.pdf
            ├── planorefugiodellago.pdf
            └── plallauquen-plano-comercial-101124.pdf
```

---

## 🎨 Sistema de Diseño (CSS)

La hoja de estilos principal (`styles.v3.css`, ~1280 líneas) implementa un sistema de diseño completo basado en custom properties:

### Paleta de Colores

| Variable | Valor | Uso |
|---|---|---|
| `--first-color` | `#cda274` | Acento dorado principal (botones, badges, hover) |
| `--first-color-dark` | `#b98d5e` | Variante oscura del acento |
| `--second-color` | `#0f172a` | Navy profundo (fondos oscuros, footer) |
| `--title-color` | `#1e293b` | Títulos (Slate 800) |
| `--text-color` | `#475569` | Texto general (Slate 600) |
| `--body-color` | `#f8fafc` | Fondo principal (Slate 50) |

### Tipografía

| Fuente | Uso | Pesos |
|---|---|---|
| Poppins | Texto general, navegación, botones | 300, 400, 500, 600, 700 |
| Playfair Display | Títulos principales y precios | 500, 600, 700 |

### Breakpoints Responsivos

| Ancho máximo | Alcance |
|---|---|
| `576px` | Footer a una columna, centrado de elementos |
| `768px` | Navbar móvil con menú desplegable glassmorphic |
| `900px` | Modal a una columna con scroll vertical habilitado |
| `1024px` | Contenedor centrado con márgenes automáticos |

---

## 🚀 Instalación y Desarrollo Local

### Requisito Clave
La aplicación utiliza **módulos ES6 nativos** (`import`/`export`), lo que impide abrirla directamente como archivo (`file:///`). El navegador bloquea las importaciones por políticas **CORS**. Es necesario servir los archivos a través de HTTP.

### Opción A: Python 3

```bash
cd v2
python -m http.server 8000
```
Acceder en: `http://localhost:8000`

### Opción B: Node.js

```bash
cd v2
npx http-server -p 8000
```
Acceder en: `http://localhost:8000`

### Opción C: Extensión Live Server (VS Code)
Abrir `v2/index.html` y activar Live Server desde la barra de estado.

---

## 📦 Deploy a Producción

### Deploy en Cloud (Railway / Render / Fly.io)

El proyecto incluye un `Dockerfile` listo para producción en el directorio `v2/`:

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
```

- **Imagen base**: `nginx:alpine` (~20 MB) — Servidor web de alto rendimiento con footprint mínimo.
- **Detección automática**: Plataformas como Railway detectan el Dockerfile y compilan el contenedor sin configuración adicional.

Para deploy vía CLI de Railway:

```bash
cd v2
railway login
railway init --name "mi-proyecto"
railway up --service "mi-proyecto"
```

### Deploy Manual (cPanel / FTP / Hosting Compartido)

No se requiere compilación. Es un copy-paste directo:

1. Conectarse al hosting vía FTP o Administrador de Archivos de cPanel.
2. Navegar al directorio raíz público (`public_html`).
3. Copiar **el contenido** de la carpeta `v2/` (no la carpeta en sí) al directorio raíz.

> **⚠️ Importante — Sensibilidad a mayúsculas:** Los servidores Linux distinguen entre mayúsculas y minúsculas en los nombres de archivos. Los logos se referencian como `logoop1.png` y `logoop3.png` (todo en minúsculas). Si los archivos físicos tienen otro formato de capitalización, las imágenes no cargarán.

---

## 🔒 Consideraciones de Seguridad

- **Sin backend ni base de datos remota**: No hay endpoints expuestos, APIs abiertas ni credenciales sensibles en el código fuente.
- **Sin dependencias de npm**: El proyecto no utiliza `node_modules`, por lo que no está expuesto a vulnerabilidades de paquetes de terceros.
- **Recursos de CDN externos**: Boxicons y Google Fonts se cargan desde CDN públicas. En caso de requerir aislamiento total, pueden descargarse localmente.
- **Formulario de contacto**: No almacena datos en ningún servidor. Redirige la consulta directamente al protocolo `wa.me` de WhatsApp.

---

## 📝 Gestión de Contenido

Para actualizar el contenido del sitio sin tocar HTML ni CSS:

| Acción | Archivo a modificar | Detalle |
|---|---|---|
| Agregar propiedad | `assets/js/properties.js` | Insertar un nuevo objeto al arreglo siguiendo el esquema |
| Editar precio/descripción | `assets/js/properties.js` | Modificar los campos del objeto correspondiente |
| Marcar como vendida | `assets/js/properties.js` | Cambiar `status` de `"available"` a `"sold"` |
| Agregar fotos | `assets/img/<carpeta>/` | Crear carpeta, agregar imágenes numeradas, actualizar `images[]` |
| Agregar plano PDF | `assets/planos/` | Subir archivo PDF y actualizar `brochureLink` |
| Cambiar hero | `assets/img/hero.webp` | Reemplazar la imagen y mantener el nombre |
| Cambiar logo | `assets/img/logoop1.png` / `logoop3.png` | Reemplazar manteniendo el nombre exacto |
| Editar info de contacto | `index.html` | Secciones del footer y formulario |
