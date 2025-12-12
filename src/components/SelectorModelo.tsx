import { Cpu } from 'lucide-react';

interface SelectorModeloProps {
  modeloSeleccionado: string;
  onModeloChange: (modelo: string) => void;
}

const modelosDisponibles = [
  {
    id: 'gemini-2.0-flash-exp',
    nombre: 'Gemini 2.5 Flash',
    descripcion: 'Modelo rápido y eficiente de Google',
    proveedor: 'Google',
  },
  {
    id: 'gpt-4o-mini',
    nombre: 'GPT-4o Mini',
    descripcion: 'Modelo optimizado de OpenAI',
    proveedor: 'OpenAI',
  },
  {
    id: 'mistral-large-latest',
    nombre: 'Mistral Large',
    descripcion: 'Modelo potente de Mistral AI',
    proveedor: 'Mistral',
  },
];

export default function SelectorModelo({ modeloSeleccionado, onModeloChange }: SelectorModeloProps) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Modelo de IA
      </label>

      <select
        value={modeloSeleccionado}
        onChange={(e) => onModeloChange(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {modelosDisponibles.map((modelo) => (
          <option key={modelo.id} value={modelo.id}>
            {modelo.nombre} ({modelo.proveedor})
          </option>
        ))}
      </select>

      <div className="border border-gray-100 rounded-lg p-3 bg-green-50">
        <div className="flex items-start gap-2">
          <Cpu className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-green-800">
            {modelosDisponibles.find(m => m.id === modeloSeleccionado) && (
              <p>
                <span className="font-medium">
                  {modelosDisponibles.find(m => m.id === modeloSeleccionado)?.nombre}
                </span>
                {' - '}
                {modelosDisponibles.find(m => m.id === modeloSeleccionado)?.descripcion}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
