import React, { useState, useEffect } from 'react';
import { X, Save, User, Phone, MapPin, FileText } from 'lucide-react';
import { ClientData } from '../types';

interface EditClientModalProps {
  client: ClientData;
  onClose: () => void;
  onSave: (client: ClientData) => void;
}

export const EditClientModal: React.FC<EditClientModalProps> = ({ client, onClose, onSave }) => {
  const [formData, setFormData] = useState<ClientData>(client);

  // Fecha com ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleChange = (field: keyof ClientData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Editar Cliente
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Nome</label>
              <input 
                value={formData.name || ''} 
                onChange={e => handleChange('name', e.target.value)}
                className="w-full p-3 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Contato</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
                  <input 
                    value={formData.phone || ''} 
                    onChange={e => handleChange('phone', e.target.value)}
                    className="w-full pl-10 p-3 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
               </div>
               <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Interesse</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
                  <input 
                    value={formData.interest || ''} 
                    onChange={e => handleChange('interest', e.target.value)}
                    className="w-full pl-10 p-3 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
               </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="block text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-600" />
              Notas e Observações
            </label>
            <textarea 
              value={formData.notes || ''} 
              onChange={e => handleChange('notes', e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-200 bg-yellow-50/50 text-slate-800 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none min-h-[120px] resize-none leading-relaxed"
              placeholder="Escreva aqui detalhes importantes sobre o cliente..."
            />
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors">
            Cancelar
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-lg shadow-blue-200 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Salvar Alterações
          </button>
        </div>

      </div>
    </div>
  );
};