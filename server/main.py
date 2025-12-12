import os
import json
import subprocess
import tempfile
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from werkzeug.utils import secure_filename

# Cargar variables de entorno
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuración
SCRIPTS_DIR = Path(__file__).parent / "scripts"
SCRIPTS_DIR.mkdir(exist_ok=True)
TIMEOUT = 30  # segundos


@app.route("/api/scripts", methods=["GET"])
def list_scripts():
    """Lista todos los scripts Python disponibles"""
    try:
        scripts = [
            f.name for f in SCRIPTS_DIR.iterdir()
            if f.is_file() and f.suffix == ".py"
        ]
        return jsonify({"scripts": sorted(scripts)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/scripts/upload", methods=["POST"])
def upload_script():
    """Sube un nuevo script Python"""
    try:
        if "file" not in request.files:
            return jsonify({"error": "No se envió ningún archivo"}), 400

        file = request.files["file"]

        if file.filename == "":
            return jsonify({"error": "Nombre de archivo vacío"}), 400

        if not file.filename.endswith(".py"):
            return jsonify({"error": "Solo se permiten archivos .py"}), 400

        filename = secure_filename(file.filename)
        filepath = SCRIPTS_DIR / filename

        file.save(filepath)

        return jsonify({
            "status": "ok",
            "filename": filename,
            "mensaje": "Script subido exitosamente"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/scripts/<script_name>", methods=["DELETE"])
def delete_script(script_name):
    """Elimina un script existente"""
    try:
        if not script_name.endswith(".py"):
            return jsonify({"error": "Solo se pueden eliminar archivos .py"}), 400

        filename = secure_filename(script_name)
        filepath = SCRIPTS_DIR / filename

        if not filepath.exists():
            return jsonify({"error": "El script no existe"}), 404

        filepath.unlink()

        return jsonify({
            "status": "deleted",
            "mensaje": "Script eliminado exitosamente"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/run", methods=["POST"])
def run_script():
    """Ejecuta un script Python con el texto de entrada"""
    try:
        data = request.get_json()

        if not data or "script" not in data or "input_text" not in data:
            return jsonify({
                "error": "Se requieren los campos 'script' e 'input_text'"
            }), 400

        script_name = secure_filename(data["script"])
        input_text = data["input_text"]

        # Validar que el script existe
        script_path = SCRIPTS_DIR / script_name
        if not script_path.exists():
            return jsonify({"error": f"El script '{script_name}' no existe"}), 404

        # Crear archivo temporal con el contenido del informe
        with tempfile.NamedTemporaryFile(
            mode="w",
            suffix=".txt",
            delete=False,
            encoding="utf-8"
        ) as temp_file:
            temp_file.write(input_text)
            temp_file_path = temp_file.name

        try:
            # Ejecutar el script
            result = subprocess.run(
                ["python3", str(script_path), temp_file_path],
                capture_output=True,
                text=True,
                timeout=TIMEOUT,
                env={**os.environ, "PYTHONIOENCODING": "utf-8"}
            )

            return jsonify({
                "stdout": result.stdout,
                "stderr": result.stderr,
                "exit_code": result.returncode
            })

        finally:
            # Limpiar archivo temporal
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)

    except subprocess.TimeoutExpired:
        return jsonify({
            "stdout": "",
            "stderr": f"El script tardó más de {TIMEOUT} segundos en ejecutarse",
            "exit_code": -1
        }), 408

    except Exception as e:
        return jsonify({
            "stdout": "",
            "stderr": str(e),
            "exit_code": -1
        }), 500


@app.route("/health", methods=["GET"])
def health():
    """Endpoint de salud"""
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
