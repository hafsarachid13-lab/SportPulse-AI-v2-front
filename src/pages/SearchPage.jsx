import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { ArticleCard } from "@/components/ArticleCard";
import { Search as SearchIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
export default function SearchPage() {
  const [query, setQuery] = useState("");

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['articles', 'search'],
    queryFn: async () => {
      const { data } = await apiClient.get('/articles');
      return Array.isArray(data) ? data : (data.articles || data.items || []);
    }
  });

  const results = query.length >= 2
    ? (articles || []).filter(a => 
        (a.title?.toLowerCase().includes(query.toLowerCase())) ||
        (a.summary?.toLowerCase().includes(query.toLowerCase())) ||
        (Array.isArray(a.tags) && a.tags.some(t => t.toLowerCase().includes(query.toLowerCase())))
      )
    : [];
    return (<AppLayout>
      <div className="w-full space-y-6">
        <h1 className="text-2xl font-heading font-bold">Recherche</h1>

        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"/>
          <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher par mot-clé, joueur, équipe..." className="w-full bg-card border border-border rounded-xl pl-12 pr-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"/>
        </div>

        {query.length >= 2 && !isLoading && (
          <p className="text-sm text-muted-foreground">{results.length} résultat(s) pour « {query} »</p>
        )}

        <div className="space-y-4">
          {isLoading && query.length >= 2 ? (
            <p className="text-sm text-muted-foreground">Recherche en cours...</p>
          ) : results.length > 0 ? (
            results.map(a => <ArticleCard key={a.id} article={a} />)
          ) : query.length >= 2 ? (
            <p className="text-sm text-muted-foreground">Aucun résultat trouvé.</p>
          ) : null}
        </div>

        {query.length < 2 && (<p className="text-center text-muted-foreground text-sm py-12">Tapez au moins 2 caractères pour lancer la recherche</p>)}
      </div>
    </AppLayout>);
}
