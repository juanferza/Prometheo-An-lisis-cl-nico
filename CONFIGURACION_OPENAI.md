# Configuración de OpenAI API Key

Para usar modelos de OpenAI (como GPT-4o Mini) en tu aplicación, necesitas configurar la API key de OpenAI como un secret en Supabase.

## Pasos para Configurar

### 1. Accede al Dashboard de Supabase
- Ve a: https://supabase.com/dashboard
- Selecciona tu proyecto

### 2. Navega a la Sección de Secrets
- En el menú lateral, ve a **Project Settings** (Configuración del Proyecto)
- Luego selecciona **Edge Functions**
- Busca la sección **Secrets** o **Environment Variables**

### 3. Agrega el Secret de OpenAI
Crea un nuevo secret con los siguientes datos:

- **Name (Nombre)**: `OPENAI_API_KEY`
- **Value (Valor)**: `tu_clave_api_aquí`

### 4. Guarda los Cambios
- Haz clic en **Save** o **Add Secret**
- El secret estará disponible automáticamente para todas tus Edge Functions

## Verificación

Una vez configurado el secret:

1. El selector de modelo en tu aplicación mostrará ambas opciones:
   - Gemini 2.5 Flash (predeterminado)
   - GPT-4o Mini

2. Podrás seleccionar cualquiera de los dos modelos antes de ejecutar un análisis

3. El modelo seleccionado se usará para procesar el informe

## Seguridad

- La API key **NUNCA** se expone en el código del frontend
- Solo las Edge Functions en el backend tienen acceso al secret
- Supabase maneja la seguridad de los secrets automáticamente

## Modelos Disponibles

### Gemini 2.5 Flash
- Proveedor: Google
- Rápido y eficiente
- Ya configurado y funcionando

### GPT-4o Mini
- Proveedor: OpenAI
- Modelo optimizado
- Requiere la configuración del secret descrita arriba

## Troubleshooting

Si recibes un error que dice "OPENAI_API_KEY no configurada":
1. Verifica que hayas agregado el secret en Supabase
2. Asegúrate de que el nombre sea exactamente `OPENAI_API_KEY`
3. Espera unos segundos para que el cambio se propague
4. Intenta ejecutar el análisis nuevamente

## Notas Adicionales

- Los secrets se aplican automáticamente a todas las Edge Functions
- No necesitas reiniciar nada después de agregar el secret
- Puedes cambiar o rotar la API key en cualquier momento desde el dashboard
