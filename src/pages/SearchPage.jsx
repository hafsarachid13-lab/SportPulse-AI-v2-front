import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { mockArticles } from "@/data/mockData";
import { ArticleCard } from "@/components/ArticleCard";
import { Search as SearchIcon } from "lucide-react";
export default function SearchPage() {
    const [query, setQuery] = useState("");
    const results = query.length >= 2
        ? mockArticles.filter(a => a.title.toLowerCase().includes(query.toLowerCase()) ||
            a.summary.toLowerCase().includes(query.toLowerCase()) ||
            a.tags.some(t => t.toLowerCase().includes(query.toLowerCase())))
        : [];
    return (<AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-heading font-bold">Recherche</h1>

        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"/>
          <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher par mot-clé, joueur, équipe..." className="w-full bg-card border border-border rounded-xl pl-12 pr-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"/>
        </div>

        {query.length >= 2 && (<p className="text-sm text-muted-foreground">{results.length} résultat(s) pour « {query} »</p>)}

        <div className="space-y-4">
          {results.map(a => <ArticleCard key={a.id} article={a}/>)}
        </div>

        {query.length < 2 && (<p className="text-center text-muted-foreground text-sm py-12">Tapez au moins 2 caractères pour lancer la recherche</p>)}
      </div>
    </AppLayout>);
}
