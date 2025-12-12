# Sistema de Análisis de Informes Patológicos

Aplicación web profesional para procesar y analizar informes patológicos utilizando scripts Python con inteligencia artificial.

## Características

- Interfaz web intuitiva completamente en español
- Carga de informes mediante texto o archivos .txt
- **Múltiples modelos de IA**: Gemini 2.5 Flash y GPT-4o Mini
- **Análisis personalizados**: Crea nuevos tipos de análisis sin código
- Ejecución de análisis mediante Edge Functions en la nube
- Visualización de resultados en formato JSON y tablas
- Historial persistente de ejecuciones con Supabase
- Gestión completa de análisis personalizados
- Diseño responsivo y profesional

## Estructura del Proyecto

```
project/
├── server/                    # Backend Python Flask
│   ├── scripts/              # Scripts de análisis Python
│   │   ├── detec_spitz.py
│   │   ├── detec_spitz_chunked.py
│   │   └── clasificacion_patologia.py
│   ├── main.py               # Servidor Flask
│   ├── requirements.txt      # Dependencias Python
│   └── .env                  # Variables de entorno del backend
├── src/                      # Frontend React
│   ├── components/           # Componentes React
│   ├── lib/                  # Utilidades y configuración
│   └── App.tsx               # Componente principal
└── package.json              # Dependencias Node.js
```

## Requisitos Previos

- Node.js 18 o superior
- Cuenta de Supabase (ya configurada)
- API Key de Google Gemini (ya configurada)
- API Key de OpenAI (opcional, para GPT-4o Mini)

## Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd project
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Las variables de entorno de Supabase ya están configuradas en `.env`:
- `VITE_SUPABASE_URL` - URL del proyecto Supabase
- `VITE_SUPABASE_ANON_KEY` - Clave pública de Supabase

### 4. Configurar API Key de OpenAI (Opcional)

Si deseas usar GPT-4o Mini, sigue las instrucciones en **CONFIGURACION_OPENAI.md** para configurar la API key en Supabase.

## Uso

### Iniciar la aplicación

```bash
npm run dev
```

La aplicación web estará disponible automáticamente. El backend se ejecuta en Supabase Edge Functions.

## Uso de la Aplicación

### 1. Ingresar un Informe

- **Opción A**: Pega el texto del informe directamente en el área de texto grande
- **Opción B**: Haz clic en "Subir archivo .txt" y selecciona un archivo de texto

### 2. Seleccionar Tipo de Análisis

El selector muestra dos grupos:

**Análisis Predefinidos:**
- Clasificación general de informes patológicos
- Detección y clasificación de tumores de Spitz
- Detección de Spitz (procesamiento por fragmentos)

**Análisis Personalizados:**
- Análisis creados por ti desde la sección "Gestionar Análisis"

### 3. Seleccionar Modelo de IA

Elige el modelo que procesará el informe:
- **Gemini 2.5 Flash** (Google) - Predeterminado
- **GPT-4o Mini** (OpenAI) - Requiere configuración (ver CONFIGURACION_OPENAI.md)

### 4. Ejecutar el Análisis

- Haz clic en el botón "Ejecutar Análisis"
- El procesamiento se realiza en la nube mediante Edge Functions
- Los resultados aparecerán automáticamente

### 5. Ver Resultados

- **Pestaña Vista Organizada**: Muestra datos estructurados en tablas
- **Pestaña JSON Técnico**: Muestra el resultado completo formateado

### 6. Gestionar Análisis Personalizados

Haz clic en **"Gestionar Análisis"** en la barra superior para:
- **Crear nuevos análisis**: Define prompts personalizados para extraer información específica
- **Editar análisis existentes**: Modifica prompts y configuraciones
- **Activar/Desactivar**: Controla qué análisis están disponibles
- **Eliminar análisis**: Remueve análisis que ya no necesites

Ver **GUIA_ANALISIS_PERSONALIZADOS.md** para detalles completos.

### 7. Historial

- El panel derecho muestra todas las ejecuciones previas
- Haz clic en cualquier item para recargar el informe y sus resultados
- Usa el botón de basura para limpiar todo el historial

## Formatos de Salida de los Scripts

### detec_spitz.py

```json
{
  "clasificacion_spitz": {
    "tipo_spitz": "nevus_spitz | spitz_atipico | melanoma_tipo_spitz | no_spitz",
    "localizacion": "",
    "microscopia": {...},
    "inmunohistoquimica": {...},
    "diagnostico_final": ""
  },
  "modelo": "gemini-2.5-flash",
  "procesado": true
}
```

### detec_spitz_chunked.py

```json
{
  "fragmentos_analizados": 5,
  "resultados_por_fragmento": [
    {
      "fragmento_inicio": "PACIENTE...",
      "clasificacion": "Spitz"
    }
  ],
  "clasificacion_final": "Spitz",
  "modelo": "gemini-2.5-flash"
}
```

### clasificacion_patologia.py

```json
{
  "Atributos": {
    "administrativo": {...},
    "paciente": {...},
    "diagnostico": "..."
  },
  "ModeloUsado": "gemini-2.5-flash",
  "Procesado": true
}
```

## Arquitectura del Sistema

### Edge Functions (Backend)

El sistema utiliza Supabase Edge Functions para procesar los informes:

**clasificacion-patologia**
- Extrae información estructurada de informes patológicos
- Soporta Gemini y OpenAI

**deteccion-spitz**
- Clasifica tumores de Spitz
- Extrae características microscópicas e inmunohistoquímicas
- Soporta Gemini y OpenAI

**analisis-personalizado**
- Ejecuta análisis configurados por el usuario
- Usa prompts personalizados
- Soporta Gemini y OpenAI

## Base de Datos Supabase

La aplicación utiliza Supabase con las siguientes tablas:

### historial_ejecuciones
Almacena todas las ejecuciones de análisis:
- `id`: Identificador único
- `created_at`: Fecha y hora de ejecución
- `nombre_script`: Nombre del análisis ejecutado
- `texto_entrada`: Texto completo del informe
- `resultado_stdout`: Resultado JSON del análisis
- `resultado_stderr`: Errores si los hay
- `codigo_salida`: Código de salida
- `preview_entrada`: Vista previa de 50 caracteres

### analisis_personalizados
Almacena configuraciones de análisis personalizados:
- `id`: Identificador único
- `nombre`: Nombre interno del análisis
- `descripcion`: Descripción visible al usuario
- `prompt`: Prompt para el modelo de IA
- `estructura_campos`: Estructura JSON esperada
- `activo`: Si el análisis está disponible
- `created_at` / `updated_at`: Timestamps

## Solución de Problemas

### Error al usar GPT-4o Mini

- Verifica que hayas configurado `OPENAI_API_KEY` en Supabase
- Consulta **CONFIGURACION_OPENAI.md** para instrucciones detalladas
- Espera unos segundos después de configurar el secret

### Los análisis personalizados no aparecen

- Verifica que estén marcados como "Activo"
- Recarga la página
- Revisa la consola del navegador para errores

### No se guarda el historial

- Verifica las credenciales de Supabase en el archivo `.env`
- Comprueba la conexión a internet
- Revisa la consola del navegador para errores

### Error al ejecutar análisis

- Verifica que el texto del informe no esté vacío
- Asegúrate de haber seleccionado un tipo de análisis
- Revisa los mensajes de error en los resultados

## Tecnologías Utilizadas

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- Vite
- Supabase Client
- Lucide React (iconos)

### Backend / Cloud
- Supabase Edge Functions (Deno)
- Supabase Database (PostgreSQL)
- Google Gemini AI
- OpenAI GPT-4o Mini

## Documentación Adicional

- **INICIO_RAPIDO.md** - Guía de inicio rápido
- **GUIA_ANALISIS_PERSONALIZADOS.md** - Cómo crear análisis personalizados
- **CONFIGURACION_OPENAI.md** - Configuración de OpenAI API Key
- **GUIA_SCRIPTS.md** - Información sobre los scripts disponibles

## Licencia

Este proyecto es privado y confidencial.

## Soporte

Para reportar problemas o solicitar nuevas funcionalidades, contacta al equipo de desarrollo.
