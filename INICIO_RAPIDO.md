# Inicio Rápido

## Configuración Inicial (Solo primera vez)

### 1. Instalar dependencias del frontend

```bash
npm install
```

### 2. Configurar el backend

```bash
cd server
python3 -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Configurar Google API Key

Edita `server/.env` y agrega tu API Key:

```env
GOOGLE_API_KEY=tu_api_key_de_google_aqui
```

## Ejecutar la Aplicación

### Terminal 1 - Backend

```bash
cd server
source venv/bin/activate  # Si usas entorno virtual
python main.py
```

Deberías ver:
```
 * Running on http://127.0.0.1:5000
```

### Terminal 2 - Frontend

```bash
npm run dev
```

Deberías ver:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

## Abrir la Aplicación

Abre tu navegador en: **http://localhost:5173**

## Verificar que todo funciona

1. La interfaz debe cargar sin errores
2. El selector de scripts debe mostrar 3 scripts:
   - `clasificacion_patologia.py`
   - `detec_spitz.py`
   - `detec_spitz_chunked.py`
3. Debes poder escribir en el área de texto
4. El botón "Ejecutar Análisis" debe estar habilitado al tener texto y script seleccionado

## Probar con un Ejemplo

Pega este informe de ejemplo:

```
Lesión pigmentada en muslo.
Microscopía: proliferación melanocítica compuesta, simétrica, con maduración en profundidad.
Mitosis escasas.
IHQ: p16 positivo difuso, Ki67 <5%, HMB45 decreciente en profundidad.
Diagnóstico: Nevus de Spitz benigno.
```

1. Selecciona el script `detec_spitz.py`
2. Haz clic en "Ejecutar Análisis"
3. Espera unos segundos
4. Deberías ver los resultados en formato JSON

## Solución Rápida de Problemas

### Error: "No se pudo conectar al servidor"

- Verifica que el backend esté corriendo en el puerto 5000
- Revisa la terminal del backend para ver errores

### Error: "NO hay API KEY configurada"

- Edita `server/.env` y agrega tu `GOOGLE_API_KEY`
- Reinicia el servidor backend

### Scripts no aparecen en el selector

- Verifica que los archivos .py estén en `server/scripts/`
- Verifica que el backend esté corriendo
- Abre la consola del navegador (F12) para ver errores

### El historial no se guarda

- Las credenciales de Supabase ya están configuradas
- Verifica tu conexión a internet
- Revisa la consola del navegador para errores de Supabase

## Comandos Útiles

```bash
# Frontend
npm run dev          # Modo desarrollo
npm run build        # Compilar para producción
npm run preview      # Vista previa de producción

# Backend (desde directorio server/)
python main.py       # Iniciar servidor
```

## Obtener Google API Key

1. Ve a https://console.cloud.google.com/
2. Crea un proyecto nuevo
3. Habilita la API de Gemini (Generative Language API)
4. Ve a "Credenciales" → "Crear credenciales" → "Clave de API"
5. Copia la clave y pégala en `server/.env`

## Notas Importantes

- El backend debe estar corriendo en **http://localhost:5000**
- El frontend debe estar en **http://localhost:5173**
- Ambos deben estar ejecutándose simultáneamente
- La primera ejecución puede tardar un poco más
- El timeout máximo para scripts es de 30 segundos
