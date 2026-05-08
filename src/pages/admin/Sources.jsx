import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { 
  Globe, Rss, Code, CheckCircle2, XCircle, Loader2, 
  Plus, AlertTriangle, ShieldCheck, ExternalLink, Trash2, 
  Activity, BarChart3, Database, Search
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
import { toast } from "sonner";

const typeIcon = { rss: Rss, scraping: Globe, api: Code };

export default function AdminSourcesPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [newSource, setNewSource] = useState({ name: "", url: "", sport: "" });

  // Fetch sources
  const { data: sources = [], isLoading } = useQuery({
    queryKey: ['sources'],
    queryFn: async () => {
      const { data } = await apiClient.get('/sources');
      return Array.isArray(data) ? data : [];
    }
  });

  // Toggle Mutation
  const toggleMutation = useMutation({
    mutationFn: (id) => apiClient.patch(`/sources/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sources'] });
      toast.success("Statut mis à jour");
    }
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/sources/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sources'] });
      toast.success("Source supprimée");
    }
  });

  // Validation Logic
  const handleVerify = async () => {
    if (!newSource.url) return toast.error("URL requise");
    setIsValidating(true);
    try {
      const { data } = await apiClient.post('/sources/validate', { 
        url: newSource.url
      });
      setValidationResult(data);
      if (data.is_valid) {
        toast.success(`Validation réussie ! Type détecté: ${data.detected_type.toUpperCase()}`);
      } else {
        toast.warning("Validation échouée : " + data.message);
      }
    } catch (err) {
      toast.error("Erreur technique lors de la validation");
    } finally {
      setIsValidating(false);
    }
  };

  // Add Mutation
  const addMutation = useMutation({
    mutationFn: (data) => apiClient.post('/sources', {
      ...data,
      type: validationResult?.detected_type || "scraping"
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sources'] });
      setIsModalOpen(false);
      setNewSource({ name: "", url: "", sport: "" });
      setValidationResult(null);
      toast.success("Source ajoutée avec succès");
    }
  });

  return (
    <AppLayout>
      <div className="w-full space-y-8 pb-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-3">
              <Database className="w-8 h-8 text-orange-500" />
              Gestion des sources
            </h1>
            <p className="text-muted-foreground mt-1 font-medium text-slate-400">Configurez et surveillez vos flux d'extraction automatisés</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-orange-600 hover:bg-orange-500 text-white px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-orange-900/20"
          >
            <Plus className="w-4 h-4" /> Ajouter une source
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="bg-blue-500/10 p-3 rounded-xl"><Activity className="w-6 h-6 text-blue-500" /></div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Sources Actives</p>
                <p className="text-2xl font-heading font-bold text-slate-100">{sources.filter(s => s.is_active).length} / {sources.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="bg-emerald-500/10 p-3 rounded-xl"><ShieldCheck className="w-6 h-6 text-emerald-500" /></div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Score Moyen</p>
                <p className="text-2xl font-heading font-bold text-slate-100">
                  {sources.length > 0 ? (sources.reduce((acc, s) => acc + (s.fiability_score || 0), 0) / sources.length * 100).toFixed(0) : 0}%
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="bg-purple-500/10 p-3 rounded-xl"><BarChart3 className="w-6 h-6 text-purple-500" /></div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Total Articles</p>
                <p className="text-2xl font-heading font-bold text-slate-100">{sources.reduce((acc, s) => acc + (s.articles_count || 0), 0)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Source</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Sport</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Fiabilité</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Articles</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Dernière collecte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-orange-500 mx-auto mb-4" />
                    <p className="text-slate-400 font-medium">Synchronisation des sources...</p>
                  </td>
                </tr>
              ) : sources.length > 0 ? (
                sources.map(s => {
                  const Icon = typeIcon[s.type?.toLowerCase()] || Globe;
                  const isReliable = (s.fiability_score * 100) >= 90;
                  
                  return (
                    <tr key={s.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-100 text-sm">
                            {s.name}
                          </span>
                          <span className="text-[11px] text-slate-500 truncate max-w-[200px] mt-0.5">{s.url}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase">
                          <Icon className="w-4 h-4 opacity-70" /> {s.type || "SCRAPING"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase">{s.sport || "N/A"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => toggleMutation.mutate(s.id)}
                            disabled={toggleMutation.isPending}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${s.is_active ? 'bg-orange-600 shadow-[0_0_10px_rgba(234,88,12,0.3)]' : 'bg-slate-700'}`}
                          >
                            <span className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${s.is_active ? 'translate-x-5' : 'translate-x-1'}`} />
                          </button>
                          <span className={`text-[10px] font-bold tracking-widest uppercase transition-colors ${s.is_active ? 'text-teal-400' : 'text-slate-500'}`}>
                            {s.is_active ? 'ACTIF' : 'INACTIF'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-sm font-bold ${isReliable ? 'text-emerald-500' : 'text-orange-400'}`}>
                          {(s.fiability_score * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-bold text-slate-300">{s.articles_count}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-4">
                          <span className="text-xs font-medium text-slate-500">{s.last_collected_at || "Jamais"}</span>
                          <button 
                            onClick={() => { if(window.confirm("Supprimer cette source ?")) deleteMutation.mutate(s.id) }}
                            className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-rose-500/10 hover:text-rose-500 rounded-md transition-all text-slate-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center text-slate-500">
                    <Database className="w-12 h-12 mx-auto mb-4 opacity-10" />
                    <p className="font-medium text-lg text-slate-400">Aucune source configurée</p>
                    <button onClick={() => setIsModalOpen(true)} className="text-orange-500 font-bold mt-2 hover:underline">Ajouter votre première source</button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Add Source Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#1e293b] w-full max-w-lg rounded-3xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-700 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-heading font-bold text-slate-100">Nouvelle source de contenu</h3>
                  <p className="text-xs text-slate-400 mt-0.5">L'IA détectera automatiquement le type (RSS ou Scraping)</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors"><XCircle className="w-6 h-6 text-slate-500" /></button>
              </div>

              <div className="p-8 space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Nom de la source</label>
                  <input 
                    type="text" 
                    placeholder="ex: L'Equipe, RSS Football..." 
                    value={newSource.name}
                    onChange={e => setNewSource(s => ({ ...s, name: e.target.value }))}
                    className="w-full bg-[#0f172a] border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all placeholder:text-slate-600 text-slate-200"
                  />
                </div>

                {/* URL with Verify */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">URL de la source</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input 
                        type="url" 
                        placeholder="https://..." 
                        value={newSource.url}
                        onChange={e => setNewSource(s => ({ ...s, url: e.target.value }))}
                        className="w-full bg-[#0f172a] border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all placeholder:text-slate-600 text-slate-200"
                      />
                    </div>
                    <button 
                      onClick={handleVerify}
                      disabled={isValidating || !newSource.url}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 rounded-xl text-sm font-bold flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                      {isValidating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Vérifier'}
                    </button>
                  </div>
                  
                  {/* Validation Result Badge */}
                  {validationResult && (
                    <div className={`mt-3 p-3 rounded-xl border flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${validationResult.is_valid ? 'bg-emerald-400/5 border-emerald-400/20 text-emerald-400' : 'bg-rose-400/5 border-rose-400/20 text-rose-400'}`}>
                      {validationResult.is_valid ? <ShieldCheck className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
                      <div className="flex-1">
                        <p className="text-xs font-bold uppercase tracking-tight">
                          Validation : {validationResult.reliability_score}% ({validationResult.detected_type?.toUpperCase()})
                        </p>
                        <p className="text-[10px] opacity-80">{validationResult.message}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sport */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Sport (optionnel)</label>
                  <input 
                    type="text" 
                    placeholder="ex: Football, Tennis..." 
                    value={newSource.sport}
                    onChange={e => setNewSource(s => ({ ...s, sport: e.target.value }))}
                    className="w-full bg-[#0f172a] border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all placeholder:text-slate-600 text-slate-200"
                  />
                </div>
              </div>

              <div className="p-6 bg-slate-900/50 border-t border-slate-700 flex gap-3">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 px-6 rounded-xl text-sm font-bold text-slate-400 hover:bg-slate-800 transition-all"
                >
                  Annuler
                </button>
                <button 
                  onClick={() => addMutation.mutate(newSource)}
                  disabled={addMutation.isPending || (validationResult && !validationResult.is_valid)}
                  className="flex-[2] bg-orange-600 text-white py-3 px-6 rounded-xl text-sm font-bold hover:bg-orange-500 transition-all shadow-lg shadow-orange-900/20 disabled:opacity-50"
                >
                  {addMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Confirmer la création'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
