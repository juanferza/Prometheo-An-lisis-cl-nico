/*
  # Agregar soporte para scripts Python personalizados

  1. Cambios en Tabla `analisis_personalizados`
    - Agregar columna `tipo_analisis` (text) - Tipo de análisis: 'prompt' o 'script_python'
    - Agregar columna `codigo_python` (text) - Contenido del archivo Python
    - Agregar columna `nombre_archivo` (text) - Nombre original del archivo .py
  
  2. Datos
    - Actualizar registros existentes para establecer tipo 'prompt' por defecto
  
  3. Notas Importantes
    - Columna `prompt` se mantiene pero puede ser NULL para scripts Python
    - Los scripts Python recibirán el texto de entrada y deben retornar JSON
    - Ambos tipos de análisis se gestionan desde la misma interfaz
*/

-- Agregar columnas nuevas para soporte de scripts Python
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'analisis_personalizados' AND column_name = 'tipo_analisis'
  ) THEN
    ALTER TABLE analisis_personalizados ADD COLUMN tipo_analisis text DEFAULT 'prompt' NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'analisis_personalizados' AND column_name = 'codigo_python'
  ) THEN
    ALTER TABLE analisis_personalizados ADD COLUMN codigo_python text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'analisis_personalizados' AND column_name = 'nombre_archivo'
  ) THEN
    ALTER TABLE analisis_personalizados ADD COLUMN nombre_archivo text;
  END IF;
END $$;

-- Permitir que prompt sea NULL (necesario para scripts Python)
ALTER TABLE analisis_personalizados ALTER COLUMN prompt DROP NOT NULL;

-- Actualizar registros existentes para que tengan tipo 'prompt'
UPDATE analisis_personalizados 
SET tipo_analisis = 'prompt' 
WHERE tipo_analisis IS NULL OR tipo_analisis = '';

-- Agregar constraint para validar tipo_analisis
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'check_tipo_analisis'
  ) THEN
    ALTER TABLE analisis_personalizados 
    ADD CONSTRAINT check_tipo_analisis 
    CHECK (tipo_analisis IN ('prompt', 'script_python'));
  END IF;
END $$;

-- Agregar constraint para validar que los campos requeridos estén presentes según el tipo
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'check_campos_requeridos'
  ) THEN
    ALTER TABLE analisis_personalizados 
    ADD CONSTRAINT check_campos_requeridos 
    CHECK (
      (tipo_analisis = 'prompt' AND prompt IS NOT NULL) OR
      (tipo_analisis = 'script_python' AND codigo_python IS NOT NULL AND nombre_archivo IS NOT NULL)
    );
  END IF;
END $$;