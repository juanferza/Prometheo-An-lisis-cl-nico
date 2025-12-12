import os
import json
import argparse
import langextract as lx
from dotenv import load_dotenv
import textwrap


# ================================================================
# FIX PARA JSON ESCAPADO
# ================================================================
def try_fix_json(possible_json):
    import json

    if isinstance(possible_json, dict):
        return possible_json

    if not isinstance(possible_json, str):
        return {}

    txt = possible_json.strip()

    try:
        return json.loads(txt)
    except:
        pass

    try:
        cleaned = txt.encode("utf-8").decode("unicode_escape")
        return json.loads(cleaned)
    except:
        pass

    try:
        cleaned = txt.replace('\\"', '"').replace("\\n", "").replace("\\t", "").replace("\\\\", "")
        return json.loads(cleaned)
    except:
        pass

    return {}


# ================================================================
# SCRIPT PRINCIPAL
# ================================================================
def main(texto_entrada):

    load_dotenv()

    # proveedor
    AI_PROVIDER = "gemini"

    api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("LANGEXTRACT_API_KEY")
    if not api_key:
        raise ValueError("NO hay API KEY configurada.")

    os.environ["LANGEXTRACT_API_KEY"] = api_key

    model_id = "gemini-2.5-flash"

    # ================================================================
    # PROMPT ESPECIALIZADO PARA TUMORES DE SPITZ
    # ================================================================
    prompt = textwrap.dedent("""
    Eres un experto en patología dermatológica.  
    Extrae SOLO lo siguiente del informe y estructúralo como JSON válido:

    {
      "tipo_spitz": "nevus_spitz | spitz_atipico | melanoma_tipo_spitz | no_spitz",
      "localizacion": "",
      "macroscopia": "",
      "microscopia": {
         "simetria": "",
         "atipia": "",
         "mitosis": "",
         "ulceracion": "",
         "margen_comprometido": ""
      },
      "inmunohistoquimica": {
         "p16": "",
         "ki67": "",
         "hmb45": "",
         "melanA": ""
      },
      "mutaciones": [],
      "diagnostico_final": ""
    }

    Reglas:
    - NO inventes valores.
    - Usa exclusivamente la información presente en el texto.
    - Si el caso no es relacionado con tumores de Spitz, marca: "tipo_spitz": "no_spitz".
    """)

    # ================================================================
    # EXAMPLES — NECESARIOS PARA LANGEXTRACT
    # ================================================================

    ejemplo_spitz_benigno = lx.data.ExampleData(
        text="""
Lesión pigmentada en muslo. Microscopía: proliferación melanocítica compuesta, simétrica, con maduración en profundidad. Mitosis escasas.
IHQ: p16 positivo difuso, Ki67 <5%, HMB45 decreciente en profundidad.
Diagnóstico: Nevus de Spitz benigno.
""",
        extractions=[
            lx.data.Extraction(
                extraction_class="patologia_spitz",
                extraction_text="Nevus de Spitz benigno.",
                attributes={
                    "tipo_spitz": "nevus_spitz",
                    "localizacion": "muslo",
                    "macroscopia": "",
                    "microscopia": {
                        "simetria": "sí",
                        "atipia": "leve",
                        "mitosis": "escasas",
                        "ulceracion": "no",
                        "margen_comprometido": "no"
                    },
                    "inmunohistoquimica": {
                        "p16": "positivo difuso",
                        "ki67": "<5%",
                        "hmb45": "decreciente en profundidad",
                        "melanA": ""
                    },
                    "mutaciones": [],
                    "diagnostico_final": "Nevus de Spitz benigno"
                }
            )
        ]
    )

    ejemplo_spitz_atipico = lx.data.ExampleData(
        text="""
Biopsia de piel del antebrazo. Lesión melanocítica compuesta, asimétrica, con atipia moderada y focos de mitosis.
IHQ: p16 expresión focal, Ki67 12%, HMB45 patrón superficial.
Diagnóstico: Tumor de Spitz atípico.
""",
        extractions=[
            lx.data.Extraction(
                extraction_class="patologia_spitz",
                extraction_text="Tumor de Spitz atípico.",
                attributes={
                    "tipo_spitz": "spitz_atipico",
                    "localizacion": "antebrazo",
                    "macroscopia": "",
                    "microscopia": {
                        "simetria": "no",
                        "atipia": "moderada",
                        "mitosis": "presentes",
                        "ulceracion": "no",
                        "margen_comprometido": "no"
                    },
                    "inmunohistoquimica": {
                        "p16": "focal",
                        "ki67": "12%",
                        "hmb45": "patrón superficial",
                        "melanA": ""
                    },
                    "mutaciones": [],
                    "diagnostico_final": "Tumor de Spitz atípico"
                }
            )
        ]
    )

    ejemplo_melanoma_spitz = lx.data.ExampleData(
        text="""
Melanoma tipo Spitz en espalda. Lesión ulcerada, asimétrica, alto índice mitótico (20/10 CGA). 
IHQ: p16 negativo, Ki67 35%, HMB45 difuso. Mutación identificada: BRAF V600E.
Diagnóstico final: Melanoma tipo Spitz.
""",
        extractions=[
            lx.data.Extraction(
                extraction_class="patologia_spitz",
                extraction_text="Melanoma tipo Spitz.",
                attributes={
                    "tipo_spitz": "melanoma_tipo_spitz",
                    "localizacion": "espalda",
                    "macroscopia": "",
                    "microscopia": {
                        "simetria": "no",
                        "atipia": "marcada",
                        "mitosis": "20/10 CGA",
                        "ulceracion": "sí",
                        "margen_comprometido": "no"
                    },
                    "inmunohistoquimica": {
                        "p16": "negativo",
                        "ki67": "35%",
                        "hmb45": "difuso",
                        "melanA": ""
                    },
                    "mutaciones": ["BRAF V600E"],
                    "diagnostico_final": "Melanoma tipo Spitz"
                }
            )
        ]
    )

    examples = [ejemplo_spitz_benigno, ejemplo_spitz_atipico, ejemplo_melanoma_spitz]

    # ================================================================
    # EJECUCIÓN DEL MODELO
    # ================================================================
    texto = texto_entrada.strip()
    attrs = {}
    error = None

    try:
        result = lx.extract(
            text_or_documents=texto,
            prompt_description=prompt,
            examples=examples,
            model_id=model_id
        )

        if result and result.extractions:
            raw = result.extractions[0].attributes
            attrs = try_fix_json(raw)

    except Exception as e:
        error = str(e)

    salida = {
        "clasificacion_spitz": attrs,
        "modelo": model_id,
        "procesado": error is None,
        "mensaje": "OK" if error is None else error
    }

    print(json.dumps(salida, ensure_ascii=False, indent=2))


# ================================================================
# CLI
# ================================================================
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Clasificación de tumores de Spitz en informes de patología.")
    parser.add_argument("comentario", type=str, help="Ruta al archivo con el informe de patología.")
    args = parser.parse_args()

    # Leer el contenido del archivo
    with open(args.comentario, 'r', encoding='utf-8') as f:
        texto_informe = f.read()

    main(texto_informe)