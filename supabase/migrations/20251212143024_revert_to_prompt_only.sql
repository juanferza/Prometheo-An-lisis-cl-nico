/*
  # Revertir a Versión 10 - Solo Análisis con Prompt AI

  1. Cambios en Tabla `analisis_personalizados`
    - Eliminar constraint `check_campos_requeridos`
    - Eliminar constraint `check_tipo_analisis`
    - Eliminar columna `nombre_archivo`
    - Eliminar columna `codigo_python`
    - Eliminar columna `tipo_analisis`
    - Restaurar constraint NOT NULL en columna `prompt`

  2. Datos
    - Eliminar todos los registros de tipo 'script_python' antes de eliminar la columna

  3. Notas Importantes
    - Esta migración revierte los cambios de la migración 20251212140726
    - Solo se mantendrán análisis con prompts AI
    - Los análisis predefinidos (clasificacion_patologia, detec_spitz) no se ven afectados
*/

-- Eliminar análisis de tipo script_python antes de eliminar columnas
DELETE FROM analisis_personalizados
WHERE tipo_analisis = 'script_python';

-- Eliminar constraints
ALTER TABLE analisis_personalizados
DROP CONSTRAINT IF EXISTS check_campos_requeridos;

ALTER TABLE analisis_personalizados
DROP CONSTRAINT IF EXISTS check_tipo_analisis;

-- Eliminar columnas agregadas para soporte de scripts Python
ALTER TABLE analisis_personalizados
DROP COLUMN IF EXISTS nombre_archivo;

ALTER TABLE analisis_personalizados
DROP COLUMN IF EXISTS codigo_python;

ALTER TABLE analisis_personalizados
DROP COLUMN IF EXISTS tipo_analisis;

-- Restaurar constraint NOT NULL en prompt
ALTER TABLE analisis_personalizados
ALTER COLUMN prompt SET NOT NULL;
