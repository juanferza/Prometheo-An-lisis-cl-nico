import os
import json
import textwrap
import argparse
import langextract as lx
from dotenv import load_dotenv


# ================================================================
# FUNCIÓN PARA REPARAR JSON EN CASO DE QUE VENGA COMO STRING
# ================================================================
def try_fix_json(possible_json):
    import json

    if isinstance(possible_json, dict):
        return possible_json

    if not isinstance(possible_json, str):
        return {}

    txt = possible_json.strip()

    # intento 1: directo
    try:
        return json.loads(txt)
    except:
        pass

    # intento 2: desescape unicode
    try:
        cleaned = txt.encode("utf-8").decode("unicode_escape")
        return json.loads(cleaned)
    except:
        pass

    # intento 3: limpieza agresiva
    try:
        cleaned = (
            txt.replace('\\"', '"')
            .replace("\\n", "")
            .replace("\\t", "")
            .replace("\\\\", "")
        )
        return json.loads(cleaned)
    except:
        pass

    return {}


# ================================================================
# SCRIPT PRINCIPAL
# ================================================================
def main(texto_entrada):

    load_dotenv()

    # Proveedor a usar (tu entorno usa Gemini)
    AI_PROVIDER = "gemini"

    if AI_PROVIDER == "gemini":
        provider_key_name = "GOOGLE_API_KEY"
    elif AI_PROVIDER == "openai":
        provider_key_name = "OPENAI_API_KEY"
    else:
        raise ValueError("Proveedor no válido")

    api_key = os.getenv(provider_key_name)

    if not api_key:
        api_key = os.getenv("LANGEXTRACT_API_KEY")
        if not api_key:
            raise ValueError("No se encontró ninguna API KEY válida")

    os.environ["LANGEXTRACT_API_KEY"] = api_key

    MODELOS = {
        "gemini": "gemini-2.5-flash",
        "openai": "gpt-5-mini",
    }

    model_id = MODELOS.get(AI_PROVIDER)

    # ================================================================
    # PROMPT
    # ================================================================
    prompt = textwrap.dedent("""
    Extrae la información del informe de patología y devuélvela como JSON estructurado con los siguientes campos:

    - administrativo
    - paciente
    - remitente
    - muestra
    - macroscopia
    - microscopia
    - inmunohistoquimica
    - diagnostico
    - recomendaciones
    - patologos

    Reglas:
    - Devuelve SIEMPRE un JSON válido.
    - No generes datos inventados.
    - Usa exclusivamente información presente en el texto.
    """)

    # ================================================================
    # EXAMPLE DATA MINIMALISTA — FUNCIONA 100% CON GEMINI
    # ================================================================
    ejemplo_1 = lx.data.ExampleData(
        text="""
INFORME ANATOMOPATOLÓGICO — No. 25P20031
Paciente: LUZ MERY RÍOS — CC 43829102 — 54 años — Femenino
Fecha ingreso: 03/02/2025 — Fecha validación: 06/02/2025
Médico remitente: Dra. Sandra Valderrama — Mastología

MACROSCOPIA:
Se reciben tres cilindros de tejido fibroadiposo.

MICROSCOPIA:
Carcinoma ductal infiltrante, grado II (Nottingham).

IHQ:
ER positivo 80%, PR 30%, HER2 negativo.

DIAGNÓSTICO:
Carcinoma ductal infiltrante, grado II (Nottingham).
""",
        extractions=[
            lx.data.Extraction(
                extraction_class="patologia",
                extraction_text="Carcinoma ductal infiltrante, grado II (Nottingham).",
                attributes={
                    "administrativo": {
                        "numero_informe": "25P20031",
                        "fecha_ingreso": "03/02/2025",
                        "fecha_validacion": "06/02/2025",
                        "tipo_informe": "INFORME ANATOMOPATOLÓGICO"
                    },
                    "paciente": {
                        "nombre": "LUZ MERY RÍOS",
                        "documento": "CC 43829102",
                        "edad": "54 años",
                        "sexo": "Femenino"
                    },
                    "remitente": {
                        "nombre": "Dra. Sandra Valderrama",
                        "especialidad": "Mastología"
                    },
                    "muestra": {
                        "tipo": "Cilindros de tejido fibroadiposo",
                        "localizacion": "Mama izquierda"
                    },
                    "macroscopia": "Se reciben tres cilindros de tejido fibroadiposo.",
                    "microscopia": {
                        "patron": "Carcinoma ductal infiltrante",
                        "grado": "II"
                    },
                    "inmunohistoquimica": {
                        "positivos": ["ER", "PR"],
                        "negativos": ["HER2"]
                    },
                    "diagnostico": "Carcinoma ductal infiltrante, grado II (Nottingham).",
                    "recomendaciones": "",
                    "patologos": []
                }
            )
        ]
    )

    examples = [ejemplo_1]

    # ================================================================
    # PROCESAMIENTO
    # ================================================================
    comentario = texto_entrada.strip()
    tokens_entrada = ""
    tokens_salida = ""
    error = None
    attrs = {}

    try:
        result = lx.extract(
            text_or_documents=comentario,
            prompt_description=prompt,
            examples=examples,
            model_id=model_id
        )

        if result and result.extractions:
            raw_attrs = result.extractions[0].attributes
            attrs = try_fix_json(raw_attrs)

        if hasattr(result, "usage"):
            tokens_entrada = result.usage.prompt_tokens
            tokens_salida = result.usage.completion_tokens

    except Exception as e:
        error = str(e)

    salida = {
        "Atributos": attrs,
        "Tokens": {"Entrada": tokens_entrada, "Salida": tokens_salida},
        "ModeloUsado": model_id,
        "Procesado": error is None,
        "Message": "Procesado correctamente" if error is None else error
    }

    print(json.dumps(salida, ensure_ascii=False, indent=2))


# ================================================================
# CLI
# ================================================================
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Extracción estructurada de informes de patología.")
    parser.add_argument("comentario", type=str, help="Ruta al archivo con el informe de patología.")
    args = parser.parse_args()

    # Leer el contenido del archivo
    with open(args.comentario, 'r', encoding='utf-8') as f:
        texto_informe = f.read()

    main(texto_informe)