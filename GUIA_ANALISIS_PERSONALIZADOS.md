# Guía de Análisis Personalizados

## Visión General

El sistema ahora incluye la capacidad de crear y gestionar análisis personalizados sin necesidad de escribir código Python. Puedes configurar nuevos tipos de análisis mediante prompts para el modelo de IA.

## Cómo Acceder

1. En la barra superior, haz clic en el botón **"Gestionar Análisis"**
2. Esto abrirá el panel de gestión de análisis personalizados

## Crear un Nuevo Análisis

### Paso 1: Abrir el Formulario
- Haz clic en el botón **"Nuevo Análisis"**

### Paso 2: Configurar el Análisis

#### Nombre del Análisis
- Identificador único del análisis (sin espacios)
- Usa guiones bajos para separar palabras
- Ejemplo: `analisis_melanoma`, `clasificacion_tumores`

#### Descripción
- Texto que verán los usuarios al seleccionar el análisis
- Debe ser claro y descriptivo
- Ejemplo: "Análisis de melanoma con clasificación ABC"

#### Prompt para el Modelo AI
Este es el componente más importante. Define cómo la IA analizará los informes.

**Estructura recomendada del prompt:**

```
Eres un experto en [área específica de patología].

Analiza el siguiente informe y extrae la información relevante.

Devuelve un JSON con la siguiente estructura:
{
  "campo1": "descripción",
  "campo2": "descripción",
  "diagnostico": "descripción"
}

Reglas:
- NO inventes información
- Usa solo datos presentes en el texto
- Si un campo no tiene información, usa ""
```

### Ejemplos de Prompts

#### Ejemplo 1: Análisis de Biopsias
```
Eres un experto en análisis de biopsias.

Extrae la siguiente información del informe y devuélvela como JSON:

{
  "tipo_biopsia": "",
  "localizacion": "",
  "hallazgos": "",
  "grado_diferenciacion": "",
  "margenes": "",
  "diagnostico": ""
}

Reglas:
- Solo extrae información presente en el texto
- No inventes datos
```

#### Ejemplo 2: Análisis de Citología
```
Eres un experto en citología.

Analiza el informe citológico y estructura la información así:

{
  "tipo_muestra": "",
  "calidad_muestra": "",
  "celularidad": "",
  "alteraciones": "",
  "clasificacion_bethesda": "",
  "conclusion": ""
}

Usa solo información del texto proporcionado.
```

## Gestionar Análisis Existentes

### Ver Análisis
- Todos los análisis personalizados aparecen en la lista principal
- Haz clic en "Ver prompt configurado" para expandir y ver el prompt completo

### Editar Análisis
1. Haz clic en el icono de lápiz (✏️)
2. Modifica los campos necesarios
3. Haz clic en "Guardar"

### Activar/Desactivar
- Haz clic en el punto de color junto al análisis
- Verde = Activo (visible para usuarios)
- Gris = Inactivo (no visible)

### Eliminar Análisis
1. Haz clic en el icono de papelera (🗑️)
2. Confirma la eliminación

## Usar un Análisis Personalizado

1. Vuelve al dashboard principal haciendo clic en **"Ver Dashboard"**
2. En el selector de análisis, verás dos grupos:
   - **Análisis Predefinidos**: Los 3 análisis originales
   - **Análisis Personalizados**: Tus análisis creados
3. Selecciona el análisis deseado
4. Pega el informe y haz clic en **"Ejecutar Análisis"**

## Visualización de Resultados

Los análisis personalizados se muestran en dos pestañas:

### Vista Organizada
- Muestra el nombre y descripción del análisis
- Presenta los resultados en formato tabla
- Cada campo se muestra con su etiqueta legible

### JSON Técnico
- Muestra la respuesta completa del modelo
- Útil para depuración y verificación

## Consejos para Buenos Prompts

1. **Sé específico**: Define exactamente qué información quieres extraer
2. **Usa estructura JSON**: El modelo funciona mejor con formatos claros
3. **Incluye reglas**: Especifica que no debe inventar información
4. **Campos claros**: Usa nombres de campos descriptivos
5. **Prueba iterativa**: Crea el análisis, pruébalo, y ajusta el prompt si es necesario

## Almacenamiento

- Todos los análisis personalizados se almacenan en Supabase
- Los resultados se guardan en el historial junto con los análisis predefinidos
- Puedes ver ejecuciones pasadas en el Panel de Historial

## Troubleshooting

### El análisis no aparece en el selector
- Verifica que esté marcado como "Activo"
- Recarga la página

### Los resultados no son los esperados
- Revisa el prompt en la pestaña "JSON Técnico"
- Ajusta el prompt para ser más específico
- Prueba con diferentes ejemplos de informes

### Error al ejecutar
- Verifica que el informe tenga la información que el prompt busca
- Asegúrate de que el prompt pida un JSON válido

## Soporte

Para reportar problemas o sugerencias sobre el sistema de análisis personalizados, contacta al administrador del sistema.
