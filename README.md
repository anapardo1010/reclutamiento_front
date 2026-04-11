# recutME — Frontend de Reclutamiento

Mini aplicación web educativa que consume la API REST del backend de reclutamiento.  
Construida con **Vite + TypeScript + SCSS**, sin frameworks como Angular o React.

---

## Requisitos previos

Antes de correr el proyecto necesitas tener instalado lo siguiente en tu computadora.

### 1. Node.js (incluye npm)

Node.js es el entorno que permite ejecutar JavaScript fuera del navegador.  
npm es el gestor de paquetes que viene incluido con Node.js y que usamos para instalar dependencias.

**Pasos para instalarlo en Windows:**

1. Entra a [https://nodejs.org](https://nodejs.org)
2. Descarga la versión **LTS** (la que dice "Recommended For Most Users")
3. Ejecuta el instalador `.msi` y sigue los pasos (deja todas las opciones por defecto)
4. Al terminar, abre una nueva ventana de **Símbolo del sistema (cmd)** o **PowerShell** y verifica:

```cmd
node --version
npm --version
```

Deberías ver algo como:

```
v20.x.x
10.x.x
```

Si ves los números, Node y npm están correctamente instalados.

---

### 2. Git (opcional pero recomendado)

Si vas a clonar el proyecto desde un repositorio, necesitas Git.

1. Descárgalo en [https://git-scm.com/download/win](https://git-scm.com/download/win)
2. Instálalo con las opciones por defecto
3. Verifica con:

```cmd
git --version
```

---

## Estructura del proyecto

```
frontend_reclutamiento/
├── index.html               ← Shell HTML principal
├── package.json             ← Dependencias y scripts
├── proxy.config.json        ← URL del backend (puerto 8080)
├── vite.config.ts           ← Configuración de Vite (puerto 4200)
├── tsconfig.json            ← Configuración de TypeScript
└── src/
    ├── main.ts              ← Punto de entrada, maneja la navegación
    ├── models/              ← Interfaces TypeScript (espejan los modelos Java)
    │   ├── candidato.model.ts
    │   └── response.model.ts
    ├── services/            ← Capa de servicios: aquí viven todos los fetch()
    │   └── candidato.service.ts
    ├── styles/              ← Estilos globales y variables de diseño
    │   ├── _variables.scss
    │   └── main.scss
    └── components/          ← Componentes de la UI
        ├── candidatos/      ← Vista principal de candidatos
        └── etapas/          ← Vista de etapas (placeholder educativo)
```

---

## Levantar el proyecto

### Paso 1 — Asegúrate de que el backend esté corriendo

El frontend necesita que la API de Spring Boot esté activa en `http://localhost:8080`.  
Abre el proyecto de backend en IntelliJ (o con Maven desde la terminal) y levántalo primero.

### Paso 2 — Abre la terminal dentro de la carpeta del frontend

Desde el explorador de Windows, entra a la carpeta `frontend_reclutamiento`, haz clic derecho en un espacio vacío y selecciona **"Abrir en Terminal"** (o **"Abrir ventana de PowerShell aquí"**).

También puedes abrir cmd/PowerShell y navegar manualmente:

```cmd
cd "C:\ruta\hacia\tu\proyecto\frontend_reclutamiento"
```

### Paso 3 — Instala las dependencias

Solo necesitas hacer esto **la primera vez** (o cuando alguien agregue nuevas dependencias):

```cmd
npm install
```

Esto descarga todo lo necesario dentro de una carpeta `node_modules/`. Puede tardar algunos segundos.

### Paso 4 — Levanta el servidor de desarrollo

```cmd
npm run dev
```

Verás algo como esto en la terminal:

```
  VITE v8.x.x  ready in 300 ms

  ➜  Local:   http://localhost:4200/
  ➜  Network: use --host to expose
```

### Paso 5 — Abre el navegador

Ve a [http://localhost:4200](http://localhost:4200)

¡Listo! La aplicación está corriendo.

---

## Apagar el servidor

En la terminal donde está corriendo Vite, presiona:

```
Ctrl + C
```

---

## Preguntas frecuentes

**¿Por qué `npm run dev` y no `npm start`?**  
Este proyecto usa Vite. El script se llama `dev`, no `start`. Siempre usa `npm run dev`.

**¿Por qué el puerto es 4200 y no 3000?**  
Está configurado así en `vite.config.ts` para parecerse al puerto que usa Angular por defecto.

**¿Qué hace `proxy.config.json`?**  
Le dice a Vite que cuando el frontend haga una petición a `/api/...`, la redirija automáticamente a `http://localhost:8080/api/...`. Así el frontend nunca necesita saber la URL completa del backend.

**Me sale error de CORS, ¿qué hago?**  
Verifica que el backend tenga configurado `WebConfig.java` con la anotación `@CrossOrigin` o la configuración global de CORS. Sin eso, el navegador bloquea las peticiones.

**Instalé Node pero `npm` no se reconoce como comando**  
Cierra y vuelve a abrir la terminal. Si sigue sin funcionar, reinicia Windows para que la variable de entorno `PATH` se actualice correctamente.

---

## Tecnologías utilizadas

| Tecnología | Versión | Para qué se usa |
|---|---|---|
| [Vite](https://vitejs.dev) | ^8.0 | Servidor de desarrollo y empaquetador |
| [TypeScript](https://www.typescriptlang.org) | ^5.4 | Tipado estático sobre JavaScript |
| [SASS/SCSS](https://sass-lang.com) | ^1.75 | Preprocesador de estilos CSS |
| Node.js | LTS | Entorno de ejecución (requerido para npm) |
