import os
import json
import argparse
import re
from dotenv import load_dotenv
import langextract as lx
from langextract.data import ExampleData, Extraction   # ✔ IMPORTACIÓN CORRECTA


# ----------------------------------------------------------
# CHUNKER CLÍNICO
# ----------------------------------------------------------
def chunk_informe(texto):
    patrones = [
        "PACIENTE", "INFORMACIÓN CLÍNICA", "INFORMACION CLINICA",
        "DATOS CLÍNICOS", "DATOS CLINICOS", "MUESTRA",
        "MACROSCOPIA", "MICROSCOPIA",
        "INMUNOHISTOQUÍMICA", "INMUNOHISTOQUIMICA",
        "MUTACIONES", "DIAGNÓSTICO", "DIAGNOSTICO",
        "RECOMENDACIONES"
    ]

    regex = r"(?i)^(?=(" + "|".join(patrones) + r"))"

    lineas = texto.splitlines()
    chunks = []
    actual = []

    for linea in lineas:
        if re.match(regex, linea.strip()):
            if actual:
                chunks.append("\n".join(actual).strip())
            actual = [linea]
        else:
            actual.append(linea)

    if actual:
        chunks.append("\n".join(actual).strip())

    return [c for c in chunks if len(c) > 40]


# ----------------------------------------------------------
# EJEMPLO CORRECTO PARA TU VERSIÓN
# ----------------------------------------------------------
example_dummy = ExampleData(
    text="Ejemplo vacío de clasificación",
    extractions=[
        Extraction(
            extraction_class="clasificacion_spitz",
            extraction_text="Indeterminado",
            attributes={}
        )
    ]
)


# ----------------------------------------------------------
# CLASIFICACIÓN DE CADA FRAGMENTO
# ----------------------------------------------------------
def clasificar_fragmento(fragmento, model_id):

    prompt = f"""
    Clasifica este fragmento en una sola palabra:
    - Spitz
    - No-Spitz
    - Indeterminado

    Solo devuelve una de esas tres palabras.

    Fragmento:
    \"\"\"
    {fragmento}
    \"\"\"
    """

    try:
        resultado = lx.extract(
            text_or_documents=fragmento,
            model_id=model_id,
            prompt_description=prompt,
            examples=[example_dummy]
        )
    except Exception as e:
        return f"ERROR: {str(e)}"

    # ✔ TU VERSIÓN DEVUELVE UN OBJETO CON .extractions
    if hasattr(resultado, "extractions") and resultado.extractions:
        return resultado.extractions[0].extraction_text.strip()

    return "Indeterminado"


# ----------------------------------------------------------
# MAIN
# ----------------------------------------------------------
def main(texto_entrada):
    load_dotenv()
    os.environ["LANGEXTRACT_API_KEY"] = os.getenv("GOOGLE_API_KEY")

    model_id = "gemini-2.5-flash"

    chunks = chunk_informe(texto_entrada)
    resultados = []
    votos = []

    for ch in chunks:
        clasif = clasificar_fragmento(ch, model_id)
        resultados.append({
            "fragmento_inicio": ch[:120] + "...",
            "clasificacion": clasif
        })
        votos.append(clasif)

    # DECISIÓN FINAL
    if "Spitz" in votos:
        final = "Spitz"
    elif all(v == "No-Spitz" for v in votos):
        final = "No-Spitz"
    else:
        final = "Indeterminado"

    print(json.dumps({
        "fragmentos_analizados": len(chunks),
        "resultados_por_fragmento": resultados,
        "clasificacion_final": final,
        "modelo": model_id,
        "procesado": True
    }, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Clasificador Spitz con chunking")
    parser.add_argument("informe", type=str, help="Ruta al archivo con el informe de patología.")
    args = parser.parse_args()

    # Leer el contenido del archivo
    with open(args.informe, 'r', encoding='utf-8') as f:
        texto_informe = f.read()

    main(texto_informe)