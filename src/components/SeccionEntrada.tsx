import { Upload, Trash2 } from 'lucide-react';
import { useRef } from 'react';

interface SeccionEntradaProps {
  textoEntrada: string;
  onTextoChange: (texto: string) => void;
}

export default function SeccionEntrada({ textoEntrada, onTextoChange }: SeccionEntradaProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.txt')) {
      alert('Solo se permiten archivos .txt');
      return;
    }

    try {
      const text = await file.text();
      onTextoChange(text);
    } catch (error) {
      alert('Error al leer el archivo');
      console.error(error);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Informe Patológico
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => onTextoChange('')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
            title="Borrar todo el contenido"
          >
            <Trash2 className="w-4 h-4" />
            Limpiar
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Subir archivo .txt
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
      <textarea
        value={textoEntrada}
        onChange={(e) => onTextoChange(e.target.value)}
        placeholder="Pegue aquí el informe patológico..."
        className="w-full h-80 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
      />
    </div>
  );
}
