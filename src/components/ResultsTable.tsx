import React from 'react';
import { ClientData } from '../types';
import { User, Phone, Home, Activity, CalendarClock, AlertCircle, Thermometer, FileText } from 'lucide-react';

interface ResultsTableProps {
  data: ClientData[];
  hasSearched: boolean;
  onClientClick?: (client: ClientData) => void;
}

const getTemperatureBadgeColor = (temp: string | null) => {
  if (!temp) return 'bg-slate-100 text-slate-600 border-slate-200';
  
  switch (temp.toLowerCase()) {
    case 'quente':
      return 'bg-red-100 text-red-700 border-red-200';
    case 'morno':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'frio':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};

export const ResultsTable: React.FC<ResultsTableProps> = ({ data, hasSearched, onClientClick }) => {
  if (!hasSearched) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-300">
        <Home className="w-16 h-16 mb-4 opacity-20" />
        <p className="text-lg">Aguardando dados para organizar...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-12 bg-white rounded-xl shadow-sm border border-slate-200">
        <AlertCircle className="w-12 h-12 mb-3 text-amber-500" />
        <p className="text-lg font-medium">Nenhum cliente identificado</p>
        <p className="text-sm">Tente fornecer mais detalhes no texto.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
        <h3 className="font-semibold text-slate-700 flex items-center gap-2">
          <User className="w-4 h-4" />
          Clientes Identificados ({data.length})
        </h3>
        <span className="text-xs text-slate-400">Clique para editar</span>
      </div>
      
      <div className="overflow-auto flex-1">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th className="p-4 min-w-[150px]">Nome</th>
              <th className="p-4 min-w-[120px]">Contato</th>
              <th className="p-4">Temperatura</th>
              <th className="p-4">Interesse</th>
              <th className="p-4">Imóvel</th>
              <th className="p-4">Status</th>
              <th className="p-4">Último Contato</th>
              <th className="p-4 min-w-[200px]">Próxima Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((client, index) => (
              <tr 
                key={client.id || index} 
                onClick={() => onClientClick && onClientClick(client)}
                className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
              >
                <td className="p-4 font-medium text-slate-900 flex items-center gap-2">
                   <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs relative">
                     {(client.name || '?').charAt(0).toUpperCase()}
                     {client.notes && (
                       <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-purple-500 border-2 border-white rounded-full"></span>
                     )}
                   </div>
                   <div className="flex flex-col">
                     <span>{client.name || 'Não identificado'}</span>
                     {client.notes && <span className="text-[10px] text-purple-600 font-medium flex items-center gap-0.5"><FileText className="w-3 h-3"/> Nota adicionada</span>}
                   </div>
                </td>
                <td className="p-4 text-slate-600">
                  <div className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {client.phone || '-'}
                  </div>
                </td>
                <td className="p-4">
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border w-fit uppercase ${getTemperatureBadgeColor(client.leadTemperature)}`}>
                    <Thermometer className="w-3 h-3" />
                    {client.leadTemperature || 'N/A'}
                  </div>
                </td>
                <td className="p-4 text-slate-700 capitalize">{client.interest || '-'}</td>
                <td className="p-4 text-slate-600">{client.propertyType || '-'}</td>
                <td className="p-4">
                   <div className="flex items-center gap-1.5 text-slate-700">
                     <Activity className="w-3 h-3 text-slate-400" />
                     {client.status || '-'}
                   </div>
                </td>
                <td className="p-4 text-slate-500 text-xs">{client.lastContact || '-'}</td>
                <td className="p-4">
                  {client.nextAction ? (
                    <div className="flex items-center gap-1.5 text-blue-700 font-medium bg-blue-50 px-2 py-1 rounded border border-blue-100 w-fit">
                      <CalendarClock className="w-3 h-3" />
                      {client.nextAction}
                    </div>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};