import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { mockArticles } from "@/data/mockData";
import { ArticleCard } from "@/components/ArticleCard";
const sports = ["Football", "Basketball", "Tennis", "Rugby", "Athlétisme", "Natation", "Cyclisme"];
const importances = ["haute", "moyenne", "basse"];
export default function ArchivesPage() {
    const [sportFilter, setSportFilter] = useState("");
    const [impFilter, setImpFilter] = useState("");
    const filtered = mockArticles.filter(a => {
        if (sportFilter && a.sport !== sportFilter)
            return false;
        if (impFilter && a.importance !== impFilter)
            return false;
        return true;
    });
    return (<AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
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

        <p className="text-sm text-muted-foreground">{filtered.length} article(s)</p>

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map(a => <ArticleCard key={a.id} article={a}/>)}
        </div>
      </div>
    </AppLayout>);
}
