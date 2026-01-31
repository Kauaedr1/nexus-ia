import React, { useState, useEffect, useMemo } from 'react';
import { extractClientData } from './services/geminiService';
import { ClientData } from './types';
import { 
  Command, Send, Loader2, Trash2, Phone, Mic, MicOff,
  Download, X, Edit3, RefreshCw, User, Sparkles, Filter, CheckSquare, Square,
  TrendingUp, AlertCircle, FileText, CheckCircle2, Circle, Calculator, DollarSign,
  Target, Info, Home, Building2, Lightbulb, ScrollText, Clock, ThumbsUp
} from 'lucide-react';

declare global { interface Window { webkitSpeechRecognition: any; SpeechRecognition: any; } }

const REQUIRED_DOCS = [
  "RG e CPF", "Comprovante de Residência", "Certidão Nasc./Casamento",
  "Carteira de Trabalho", "3 Últimos Holerites", "Imposto de Renda + Recibo", "3 Extratos Bancários"
];

// --- AUXILIARES ---
const formatCurrency = (value: string) => {
  if (!value) return "";
  const number = value.replace(/\D/g, "");
  return `R$ ${(Number(number) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;
};

const parseCurrency = (value: string) => {
  if (!value) return 0;
  return Number(value.replace(/\D/g, "")) / 100;
};

const calculateAge = (dateString: string) => {
  if (!dateString) return 30;
  const birthDate = new Date(dateString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  if (today.getMonth() < birthDate.getMonth() || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) age--;
  return age;
};

const getDaysSinceContact = (dateString: string | null) => {
  if (!dateString) return 99;
  return Math.floor((new Date().getTime() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24));
};

function App() {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedClientIndex, setSelectedClientIndex] = useState<number | null>(null);
  const [showCalculator, setShowCalculator] = useState(false);
  const [currentNote, setCurrentNote] = useState('');
  const [isUpdatingLead, setIsUpdatingLead] = useState(false);
  const [filter, setFilter] = useState<'todos' | 'quente' | 'morno' | 'frio'>('todos');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Simulador
  const [simImovel, setSimImovel] = useState('');
  const [simRenda, setSimRenda] = useState('');
  const [simEntradaManual, setSimEntradaManual] = useState('');
  const [simNascimento, setSimNascimento] = useState('');
  const [simFGTS, setSimFGTS] = useState(false);
  const [simPrazo, setSimPrazo] = useState('420'); 
  const [isNewProperty, setIsNewProperty] = useState(false); 

  const [clients, setClients] = useState<ClientData[]>(() => {
    const saved = localStorage.getItem('corretor_leads');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => { localStorage.setItem('corretor_leads', JSON.stringify(clients)); }, [clients]);

  // --- LÓGICA DE SIMULAÇÃO REATIVA ---
  const simulation = useMemo(() => {
    const valorVenda = parseCurrency(simImovel);
    const rendaBruta = parseCurrency(simRenda);
    const entradaDigitada = parseCurrency(simEntradaManual);
    const idade = calculateAge(simNascimento);
    if (valorVenda === 0) return null;

    let taxaAnual = simFGTS ? 8.66 : (isNewProperty ? 8.99 : 9.99); 
    const maxMesesIdade = (80.5 - idade) * 12;
    const prazoFinal = Math.min(parseFloat(simPrazo) || 420, maxMesesIdade);
    
    const entradaMinima = valorVenda * 0.20;
    const entradaEfetiva = Math.max(entradaDigitada, entradaMinima);
    const valorFinanciado = valorVenda - entradaEfetiva;
    
    const taxaMensal = (taxaAnual / 100) / 12;
    const primeiraParcela = (valorFinanciado / prazoFinal) + (valorFinanciado * taxaMensal) + (valorFinanciado * 0.00035) + 25; 
    
    const rendaExigida = primeiraParcela / 0.30;
    const avaliacaoNecessaria = valorVenda / 0.80; 
    const custosDocs = valorVenda * 0.05; 

    const suggestions = [];
    if (rendaBruta < rendaExigida) suggestions.push(`⚠️ Renda insuficiente. Recomendado: R$ ${rendaExigida.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`);
    if (entradaDigitada < entradaMinima && entradaDigitada > 0) suggestions.push("ℹ️ Entrada ajustada para o mínimo obrigatório (20%).");
    if (idade > 50) suggestions.push("📉 Prazo reduzido pela idade. Tente compor renda com alguém mais jovem.");

    return {
      valorVenda, entradaEfetiva, valorFinanciado, primeiraParcela, rendaExigida, 
      aprovado: rendaBruta >= rendaExigida, avaliacaoNecessaria, custosDocs, suggestions,
      prazoAnos: Math.floor(prazoFinal / 12), taxaAnual, idade
    };
  }, [simImovel, simRenda, simEntradaManual, simNascimento, simFGTS, isNewProperty, simPrazo]);

  // --- ACTIONS ---
  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setIsProcessing(true);
    try {
      const res = await extractClientData(inputText);
      setClients(prev => [...res.map(c => ({
        ...c, id: Math.random().toString(36).substr(2, 9), documents: {}, lastContact: new Date().toISOString()
      })), ...prev]);
      setInputText('');
    } catch (e) { console.error(e); } finally { setIsProcessing(false); }
  };

  const updateClient = (id: string, data: Partial<ClientData>) => {
    setClients(p => p.map(c => c.id === id ? { ...c, ...data, lastContact: new Date().toISOString() } : c));
  };

  const filteredClients = clients.filter(c => filter === 'todos' ? true : c.leadTemperature?.toLowerCase() === filter);
  const stats = useMemo(() => ({
    total: clients.length, 
    hot: clients.filter(c => c.leadTemperature === 'quente').length,
    pending: clients.filter(c => getDaysSinceContact(c.lastContact) > 3).length
  }), [clients]);

  return (
    <div className="min-h-screen bg-zinc-950 p-4 font-sans text-zinc-100 selection:bg-blue-500/30 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* HEADER */}
        <div className="flex justify-between items-center bg-zinc-900 p-5 rounded-2xl shadow-xl border border-zinc-800 backdrop-blur-md sticky top-2 z-40">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600/10 p-3 rounded-xl border border-blue-500/20 group">
              <Command className="w-6 h-6 text-blue-500 group-hover:rotate-90 transition-transform duration-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-[0.2em] text-white">NEXUS<span className="text-blue-500 ml-2 font-light">IA</span></h1>
              <p className="text-[10px] text-zinc-500 tracking-widest uppercase">Real Estate Intelligence</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowCalculator(true)} className="p-3 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-all border border-transparent hover:border-zinc-700">
              <Calculator className="w-5 h-5"/>
            </button>
          </div>
        </div>

        {/* DASHBOARD */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Leads', value: stats.total, icon: User, color: 'text-white' },
            { label: 'Prioridade', value: stats.hot, icon: TrendingUp, color: 'text-red-400' },
            { label: 'Inativos', value: stats.pending, icon: Clock, color: 'text-yellow-400' }
          ].map((s, i) => (
            <div key={i} className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 relative overflow-hidden">
              <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest block mb-1">{s.label}</span>
              <div className={`text-2xl font-black ${s.color} flex items-center gap-2`}>{s.value} <s.icon className="w-4 h-4"/></div>
            </div>
          ))}
        </div>

        {/* AI INPUT */}
        <div className="bg-zinc-900 p-5 rounded-2xl shadow-xl border border-zinc-800">
          <textarea 
            className="w-full h-24 bg-zinc-950 p-4 rounded-xl border border-zinc-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-zinc-600 resize-none transition-all"
            placeholder="Dite ou cole a conversa para a Nexus estruturar o lead..."
            value={inputText} onChange={(e) => setInputText(e.target.value)}
          />
          <div className="flex gap-2 mt-3">
            <button onClick={() => { const sr = new (window.SpeechRecognition || window.webkitSpeechRecognition)(); sr.lang='pt-BR'; sr.onstart=()=>setIsListening(true); sr.onend=()=>setIsListening(false); sr.onresult=(e:any)=>setInputText(p=>p+" "+e.results[0][0].transcript); sr.start(); }} className={`p-3 rounded-xl border border-zinc-800 ${isListening?'text-red-500 animate-pulse':'text-zinc-400'}`}><Mic/></button>
            <button onClick={handleAnalyze} disabled={isProcessing || !inputText.trim()} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 active:scale-95 transition-all">
              {isProcessing ? <Loader2 className="animate-spin"/> : <Sparkles className="w-4 h-4"/>} PROCESSAR LEAD
            </button>
          </div>
        </div>

        {/* LISTA DE LEADS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClients.map((client, index) => {
            const days = getDaysSinceContact(client.lastContact);
            const prob = Math.min(99, (client.leadTemperature==='quente'?50:20) + (Object.values(client.documents||{}).filter(Boolean).length * 7));
            return (
              <div key={client.id} onClick={() => setSelectedClientIndex(index)} className="relative p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 hover:-translate-y-1 transition-all cursor-pointer group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-full bg-zinc-800 text-zinc-500 group-hover:text-blue-400"><User/></div>
                    <div>
                      <h3 className="font-bold text-white">{client.name || "Lead"}</h3>
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-zinc-500">
                        <span>{client.status}</span>
                        <span className={prob>70?'text-green-400':'text-zinc-600'}>{prob}% Chance</span>
                      </div>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1 text-[10px] ${days<3?'text-green-500':days<6?'text-yellow-500':'text-red-500 animate-pulse'}`}>
                    <Clock className="w-3 h-3"/> {days}d
                  </div>
                </div>
                <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden mb-4">
                  <div className={`h-full transition-all duration-1000 ${prob>70?'bg-green-500':prob>40?'bg-yellow-500':'bg-red-500'}`} style={{width: `${prob}%`}}></div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${client.leadTemperature==='quente'?'text-red-400 border-red-900/50 bg-red-900/20':'text-blue-400 border-blue-900/50 bg-blue-900/20'}`}>{client.leadTemperature}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* SIMULADOR NEXUS */}
        {showCalculator && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-zinc-900 w-full max-w-md rounded-[2rem] border border-zinc-800 p-6 overflow-y-auto max-h-[90vh] animate-in zoom-in-95">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2"><Calculator className="text-blue-400"/> Simulador Nexus</h3>
                <button onClick={() => setShowCalculator(false)} className="p-2 hover:bg-zinc-800 rounded-full"><X/></button>
              </div>
              <div className="space-y-4">
                <div className="flex bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
                  <button onClick={()=>setIsNewProperty(false)} className={`flex-1 py-2 rounded-lg text-xs font-bold ${!isNewProperty?'bg-zinc-800 text-white':'text-zinc-500'}`}>USADO</button>
                  <button onClick={()=>setIsNewProperty(true)} className={`flex-1 py-2 rounded-lg text-xs font-bold ${isNewProperty?'bg-blue-600 text-white':'text-zinc-500'}`}>NOVO</button>
                </div>
                <div><label className="text-[10px] font-bold text-zinc-500 uppercase">Valor Venda</label><input type="text" value={simImovel} onChange={e=>setSimImovel(formatCurrency(e.target.value))} className="w-full bg-zinc-950 p-4 rounded-xl border border-zinc-800 focus:border-blue-500 text-white font-bold text-lg"/></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="text-[10px] font-bold text-zinc-500 uppercase">Renda Bruta</label><input type="text" value={simRenda} onChange={e=>setSimRenda(formatCurrency(e.target.value))} className="w-full bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-white"/></div>
                  <div><label className="text-[10px] font-bold text-zinc-500 uppercase">Nascimento</label><input type="date" value={simNascimento} onChange={e=>setSimNascimento(e.target.value)} className="w-full bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-white text-xs"/></div>
                </div>
                <div onClick={()=>setSimFGTS(!simFGTS)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer ${simFGTS?'bg-blue-900/20 border-blue-500/50':'bg-zinc-950 border-zinc-800'}`}>
                  {simFGTS?<CheckCircle2 className="text-blue-500"/>:<Circle className="text-zinc-600"/>}
                  <div className="text-[10px] font-bold uppercase">3 anos de FGTS</div>
                </div>
                <div><label className="text-[10px] font-bold text-zinc-500 uppercase">Entrada</label><input type="text" value={simEntradaManual} onChange={e=>setSimEntradaManual(formatCurrency(e.target.value))} className="w-full bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-white"/></div>

                {simulation && (
                  <div className={`p-4 rounded-xl space-y-3 animate-in slide-in-from-bottom-2 ${simulation.aprovado?'bg-blue-900/10 border-blue-500/20':'bg-red-900/10 border-red-500/20'}`}>
                    {!simulation.aprovado && <div className="p-3 bg-red-900/30 text-red-400 text-[10px] font-bold rounded flex flex-col gap-1 border border-red-900/50"><div>RENDA INSUFICIENTE</div><span>Necessário: R$ {simulation.rendaExigida.toLocaleString('pt-BR')}</span></div>}
                    <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                      <div className="text-yellow-500 text-[10px] font-bold uppercase flex items-center gap-2 mb-1"><Target className="w-3 h-3"/> Zerar Entrada (Avaliação Engenharia)</div>
                      <div className="text-white font-black text-lg">R$ {simulation.avaliacaoNecessaria.toLocaleString('pt-BR', {maximumFractionDigits: 2})}</div>
                    </div>
                    <div className="flex justify-between text-xs text-zinc-400 border-b border-zinc-800 pb-2"><span>1ª Parcela (SAC):</span><span className="text-blue-400 font-black text-xl">R$ {simulation.primeiraParcela.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span></div>
                    <div className="flex justify-between text-xs text-zinc-500"><span>Docs (~5%):</span><span>R$ {simulation.custosDocs.toLocaleString('pt-BR')}</span></div>
                    <div className="flex justify-between text-xs font-bold text-white bg-zinc-800 p-2 rounded"><span>TOTAL NA MÃO:</span><span>R$ {(simulation.entradaEfetiva + simulation.custosDocs).toLocaleString('pt-BR')}</span></div>
                    <div className="pt-2"><h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-1"><Lightbulb className="w-3 h-3"/> Nexus Insights</h4><ul className="space-y-1">{simulation.suggestions.map((s,i)=>(<li key={i} className="text-[10px] text-zinc-300 p-2 bg-zinc-800/50 rounded border-l-2 border-blue-500">{s}</li>))}</ul></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MODAL FICHA */}
        {selectedClientIndex !== null && filteredClients[selectedClientIndex] && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 w-full max-w-lg rounded-[2rem] border border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]">
              <div className="bg-zinc-950 p-6 border-b border-zinc-800 flex justify-between items-start">
                <div><h2 className="text-2xl font-bold">{filteredClients[selectedClientIndex].name}</h2><p className="text-blue-500 text-xs font-bold">{filteredClients[selectedClientIndex].status}</p></div>
                <button onClick={()=>setSelectedClientIndex(null)} className="p-2 hover:bg-zinc-800 rounded-full"><X/></button>
              </div>
              <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
                <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800">
                  <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2"><FileText className="text-green-500 w-4 h-4"/> Checklist Caixa</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {REQUIRED_DOCS.map(doc => {
                      const ok = filteredClients[selectedClientIndex].documents?.[doc];
                      return (
                        <div key={doc} onClick={()=>{const c=filteredClients[selectedClientIndex]; updateClient(c.id, {documents:{...c.documents, [doc]:!ok}});}} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${ok?'bg-green-900/10 border-green-500/30':'bg-zinc-900 border-zinc-800'}`}>
                          {ok?<CheckCircle2 className="text-green-500 w-5 h-4"/>:<Circle className="text-zinc-700 w-5 h-4"/>}
                          <span className={`text-xs font-medium ${ok?'text-zinc-500 line-through':'text-zinc-200'}`}>{doc}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-blue-900/20 to-zinc-900 p-5 rounded-2xl border border-blue-500/20">
                  <div className="text-[10px] font-black text-blue-300 uppercase mb-2">Sugestão Nexus</div>
                  <p className="text-sm italic text-blue-100/80 mb-4 leading-relaxed">"{filteredClients[selectedClientIndex].suggestedMessage}"</p>
                  <button onClick={()=> { const c=filteredClients[selectedClientIndex]; updateClient(c.id, {}); window.open(`https://wa.me/${c.phone?.replace(/\D/g,"")}?text=${encodeURIComponent(c.suggestedMessage||"")}`, "_blank"); }} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg active:scale-95"><Send className="w-4 h-4"/> ENVIAR WHATSAPP</button>
                </div>
                <div className="border-t border-zinc-800 pt-5">
                  <label className="text-xs font-bold text-zinc-500 uppercase mb-2 block">Novas Notas</label>
                  <textarea value={currentNote} onChange={e=>setCurrentNote(e.target.value)} className="w-full h-24 bg-zinc-950 p-4 rounded-xl border border-zinc-800 text-sm focus:border-blue-500" placeholder="Anote novos dados para atualizar a estratégia..."/>
                  <button onClick={async ()=>{ const c=filteredClients[selectedClientIndex]; setIsUpdatingLead(true); try { const res=await extractClientData(`NOTAS: ${currentNote}\nDADOS: ${JSON.stringify(c)}`); if(res[0]) updateClient(c.id, {...res[0], notes: currentNote}); } finally {setIsUpdatingLead(false);} }} disabled={isUpdatingLead} className="w-full mt-3 bg-zinc-100 hover:bg-white text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2">
                    {isUpdatingLead?<Loader2 className="animate-spin"/>:<RefreshCw className="w-4 h-4"/>} ATUALIZAR ESTRATÉGIA
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;