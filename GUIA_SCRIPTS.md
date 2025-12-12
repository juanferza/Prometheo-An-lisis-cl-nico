# Guía para Crear Scripts Python Personalizados

Esta guía explica cómo crear scripts Python que funcionen con el sistema de análisis de informes patológicos.

## Requisitos del Script

Tu script Python debe cumplir con los siguientes requisitos:

1. **Recibir el texto de entrada**: El texto del informe está disponible en la variable de entorno `INPUT_TEXT`
2. **Retornar JSON**: El script debe imprimir un JSON válido en stdout
3. **Compatibilidad**: El script se ejecuta con Python 3 en un entorno Deno Edge Function

## Estructura Básica

```python
import os
import json
import sys

def main():
    # Leer el texto de entrada desde variable de entorno
    texto_entrada = os.environ.get('INPUT_TEXT', '')

    if not texto_entrada:
        print(json.dumps({
            "error": "No se recibió texto de entrada"
        }))
        sys.exit(1)

    # Tu lógica de análisis aquí
    resultado = {
        "campo1": "valor1",
        "campo2": "valor2",
        "procesado": True
    }

    # Imprimir el resultado como JSON
    print(json.dumps(resultado, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
```

## Variables de Entorno Disponibles

Tu script tiene acceso a las siguientes variables de entorno:

- `INPUT_TEXT`: El texto del informe a analizar (obligatorio)
- `MODEL`: El modelo de IA seleccionado por el usuario (ej: "gemini-2.0-flash-exp", "gpt-4")
- `GOOGLE_API_KEY`: API key de Google para usar Gemini
- `OPENAI_API_KEY`: API key de OpenAI para usar GPT

## Ejemplo: Análisis Simple

```python
import os
import json
import re

def analizar_informe(texto):
    """Analiza el informe y extrae información básica"""
    resultado = {
        "longitud": len(texto),
        "palabras": len(texto.split()),
        "lineas": len(texto.split('\n')),
        "contiene_diagnostico": bool(re.search(r'diagn[oó]stico', texto, re.IGNORECASE)),
        "timestamp": "2024-01-01"
    }
    return resultado

def main():
    texto_entrada = os.environ.get('INPUT_TEXT', '')

    if not texto_entrada:
        resultado = {"error": "No se recibió texto de entrada"}
    else:
        resultado = analizar_informe(texto_entrada)

    print(json.dumps(resultado, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
```

## Ejemplo: Usando IA (Gemini)

```python
import os
import json
import sys

def llamar_gemini(texto, modelo):
    """Llama a la API de Gemini para analizar el texto"""
    import urllib.request
    import urllib.parse

    api_key = os.environ.get('GOOGLE_API_KEY')
    if not api_key:
        return {"error": "GOOGLE_API_KEY no configurada"}

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent?key={api_key}"

    prompt = f"""Analiza el siguiente informe patológico y extrae:
- Tipo de lesión
- Localización
- Diagnóstico principal

Informe:
{texto}

Devuelve la respuesta SOLO como JSON válido."""

    payload = json.dumps({
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 1024
        }
    }).encode('utf-8')

    req = urllib.request.Request(url, data=payload, headers={'Content-Type': 'application/json'})

    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            texto_respuesta = data['candidates'][0]['content']['parts'][0]['text']

            # Extraer JSON de la respuesta
            import re
            json_match = re.search(r'\{.*\}', texto_respuesta, re.DOTALL)
            if json_match:
                return json.loads(json_match.group(0))
    except Exception as e:
        return {"error": f"Error al llamar a Gemini: {str(e)}"}

    return {"error": "No se pudo procesar con IA"}

def main():
    texto_entrada = os.environ.get('INPUT_TEXT', '')
    modelo = os.environ.get('MODEL', 'gemini-2.0-flash-exp')

    if not texto_entrada:
        resultado = {"error": "No se recibió texto de entrada"}
    else:
        resultado = llamar_gemini(texto_entrada, modelo)

    print(json.dumps(resultado, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
```

## Ejemplo: Usando IA (OpenAI)

```python
import os
import json
import sys

def llamar_openai(texto, modelo):
    """Llama a la API de OpenAI para analizar el texto"""
    import urllib.request

    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        return {"error": "OPENAI_API_KEY no configurada"}

    url = "https://api.openai.com/v1/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    payload = json.dumps({
        "model": modelo,
        "messages": [
            {
                "role": "system",
                "content": "Eres un experto en análisis de informes patológicos. Devuelve siempre JSON válido."
            },
            {
                "role": "user",
                "content": f"Analiza este informe y extrae tipo de lesión, localización y diagnóstico:\\n\\n{texto}"
            }
        ],
        "temperature": 0.2,
        "max_tokens": 1024,
        "response_format": {"type": "json_object"}
    }).encode('utf-8')

    req = urllib.request.Request(url, data=payload, headers=headers)

    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            contenido = data['choices'][0]['message']['content']
            return json.loads(contenido)
    except Exception as e:
        return {"error": f"Error al llamar a OpenAI: {str(e)}"}

    return {"error": "No se pudo procesar con OpenAI"}

def main():
    texto_entrada = os.environ.get('INPUT_TEXT', '')
    modelo = os.environ.get('MODEL', 'gpt-4')

    if not texto_entrada:
        resultado = {"error": "No se recibió texto de entrada"}
    else:
        resultado = llamar_openai(texto_entrada, modelo)

    print(json.dumps(resultado, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
```

## Manejo de Errores

Es importante manejar errores correctamente:

```python
import os
import json
import sys
import traceback

def main():
    try:
        texto_entrada = os.environ.get('INPUT_TEXT', '')

        if not texto_entrada:
            raise ValueError("No se recibió texto de entrada")

        # Tu lógica aquí
        resultado = {"mensaje": "Análisis completado"}

        print(json.dumps(resultado, ensure_ascii=False, indent=2))

    except Exception as e:
        error_resultado = {
            "error": str(e),
            "tipo_error": type(e).__name__,
            "traceback": traceback.format_exc()
        }
        print(json.dumps(error_resultado, ensure_ascii=False, indent=2))
        sys.exit(1)

if __name__ == "__main__":
    main()
```

## Limitaciones y Consideraciones

1. **Timeout**: El script tiene un tiempo máximo de ejecución de 60 segundos
2. **Dependencias**: Solo están disponibles las bibliotecas estándar de Python 3. Si necesitas bibliotecas externas, debes usar `urllib` en lugar de `requests`
3. **Salida**: Solo se captura lo que se imprime en stdout. Los mensajes de stderr se registran pero no se muestran al usuario
4. **JSON**: La salida DEBE ser JSON válido. Si no lo es, se mostrará un error

## Buenas Prácticas

1. **Validación de entrada**: Siempre valida que recibiste el texto de entrada
2. **Estructura consistente**: Mantén una estructura JSON consistente en tus respuestas
3. **Mensajes claros**: Si hay un error, proporciona un mensaje claro y útil
4. **Documentación interna**: Comenta tu código para facilitar el mantenimiento
5. **Pruebas locales**: Prueba tu script localmente antes de subirlo
6. **Usa bibliotecas estándar**: Prefiere `urllib` sobre `requests`, usa `json` en lugar de librerías externas

## Subir tu Script

1. Ve al panel "Gestionar Análisis"
2. Haz clic en "Nuevo Análisis"
3. Selecciona "Script Python" como tipo de análisis
4. Proporciona un nombre y descripción
5. Carga tu archivo .py
6. Guarda y activa tu análisis

¡Tu script estará disponible inmediatamente para usar en el sistema!
