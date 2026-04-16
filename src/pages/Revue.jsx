import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { mockArticles } from "@/data/mockData";
import { ArticleCard } from "@/components/ArticleCard";
import { Calendar } from "lucide-react";
const sports = ["Football", "Basketball", "Tennis", "Rugby", "Athlétisme", "Natation", "Cyclisme"];
export default function RevuePage() {
    const [sportFilter, setSportFilter] = useState("");
    const today = mockArticles.filter(a => {
        if (a.date !== "2026-04-16")
            return false;
        if (sportFilter && a.sport !== sportFilter)
            return false;
        return true;
    });
    const yesterday = mockArticles.filter(a => {
        if (a.date !== "2026-04-15")
            return false;
        if (sportFilter && a.sport !== sportFilter)
            return false;
        return true;
    });
    return (<AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-heading font-bold mb-1">Revue de presse du jour</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1"><Calendar className="w-3.5 h-3.5"/> 16 avril 2026 — Générée par IA</p>
          </div>

          <select value={sportFilter} onChange={e => setSportFilter(e.target.value)} className="self-start md:self-auto bg-background border-2 border-foreground/80 rounded-2xl px-4 py-2.5 text-base text-foreground min-w-[190px]" aria-label="Filtrer par sport">
            <option value="">Tous les sports</option>
            {sports.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-accent uppercase tracking-wide mb-3">Aujourd'hui</h2>
          <div className="space-y-4">
            {today.map(a => <ArticleCard key={a.id} article={a}/>)}
          </div>
        </div>

        {yesterday.length > 0 && (<div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Hier</h2>
            <div className="space-y-4">
              {yesterday.map(a => <ArticleCard key={a.id} article={a}/>)}
            </div>
          </div>)}
      </div>
    </AppLayout>);
}
