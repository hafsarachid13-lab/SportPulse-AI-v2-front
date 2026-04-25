import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { ArticleCard } from "@/components/ArticleCard";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
const sports = ["Football", "Basketball", "Tennis", "Rugby", "Athlétisme", "Natation", "Cyclisme"];
const importances = ["haute", "moyenne", "basse"];
export default function ArchivesPage() {
  const [sportFilter, setSportFilter] = useState("");
  const [impFilter, setImpFilter] = useState("");

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['articles', 'archive'],
    queryFn: async () => {
      const { data } = await apiClient.get('/articles');
      return Array.isArray(data) ? data : (data.articles || data.items || []);
    }
  });

  const filtered = (articles || []).filter(a => {
    if (sportFilter && a.sport !== sportFilter)
      return false;
    if (impFilter && a.importance !== impFilter)
      return false;
    return true;
  });
    return (<AppLayout>
      <div className="w-full space-y-6">
        <h1 className="text-2xl font-heading font-bold">Archives</h1>

        <div className="flex flex-wrap gap-3">
          <select value={sportFilter} onChange={e => setSportFilter(e.target.value)} className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground">
            <option value="">Tous les sports</option>
            {sports.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={impFilter} onChange={e => setImpFilter(e.target.value)} className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground">
            <option value="">Toute importance</option>
            {importances.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
          {(sportFilter || impFilter) && (<button onClick={() => { setSportFilter(""); setImpFilter(""); }} className="text-sm text-accent font-semibold hover:underline">
              Réinitialiser
            </button>)}
        </div>

        <p className="text-sm text-muted-foreground">{isLoading ? "Chargement..." : `${filtered.length} article(s)`}</p>

        <div className="grid md:grid-cols-2 gap-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Chargement des archives...</p>
          ) : filtered.length > 0 ? (
            filtered.map(a => <ArticleCard key={a.id} article={a} />)
          ) : (
            <p className="text-sm text-muted-foreground">Aucun article trouvé avec ces filtres.</p>
          )}
        </div>
      </div>
    </AppLayout>);
}
