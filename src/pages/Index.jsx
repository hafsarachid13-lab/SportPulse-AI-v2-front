import { useState, useMemo, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { ArticleCard } from "@/components/ArticleCard";
import { NewsCarousel } from "@/components/NewsCarousel";
import { 
  Newspaper, TrendingUp, Database, Zap, ArrowRight, 
  Search, RotateCcw, Filter, Trophy, Globe,
  Loader2, Info
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    sport: "",
    source: "",
    keyword: ""
  });
  
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [filteredResults, setFilteredResults] = useState([]);

  // Independent route for sports
  const { data: sportsData } = useQuery({
    queryKey: ['sports-list'],
    queryFn: async () => {
      const { data } = await apiClient.get('/sports');
      // On s'attend à une liste ou {sports: [...]}
      return Array.isArray(data) ? data : (data?.sports || []);
    }
  });

  // Independent route for sources
  const { data: sourcesData } = useQuery({
    queryKey: ['sources-list'],
    queryFn: async () => {
      const { data } = await apiClient.get('/sources');
      // On s'attend à une liste ou {sources: [...]}
      return Array.isArray(data) ? data : (data?.sources || []);
    }
  });

  // Fetch all articles for filtering
  const { data: articlesData, isLoading: articlesLoading } = useQuery({
    queryKey: ['articles', 'all'],
    queryFn: async () => {
      const { data } = await apiClient.get('/articles');
      return Array.isArray(data) ? data : (data.articles || data.items || []);
    }
  });

  const { data: statsData } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const { data } = await apiClient.get('/stats');
      return data;
    }
  });

  // Use the independent sports data
  const availableSports = useMemo(() => {
    const rawSports = (sportsData || []).map(s => s.nom || s);
    return [...new Set(rawSports)].sort();
  }, [sportsData]);

  // Use the independent sources data
  const availableSources = useMemo(() => {
    const rawSources = (sourcesData || []).map(s => s.name || s);
    return [...new Set(rawSources)].sort();
  }, [sourcesData]);

  const handleSearch = () => {
    setIsSearching(true);
    setHasSearched(true);
    
    // Simulate a small delay for UX
    setTimeout(() => {
      const results = (articlesData || []).filter(article => {
        // Sport comparison (case-insensitive)
        const articleSport = (article.sport_category || article.sport || "").toLowerCase();
        const selectedSport = searchParams.sport.toLowerCase();
        const matchesSport = !selectedSport || articleSport === selectedSport;
        
        // Source comparison (case-insensitive)
        const articleSourceObj = article.source;
        const articleSourceName = (typeof articleSourceObj === 'object' ? articleSourceObj?.name : articleSourceObj || "").toString().toLowerCase();
        const selectedSource = searchParams.source.toLowerCase();
        const matchesSource = !selectedSource || articleSourceName === selectedSource;
        
        // Keyword comparison
        const keyword = searchParams.keyword.trim().toLowerCase();
        const matchesKeyword = !keyword || 
          article.title?.toLowerCase().includes(keyword) || 
          article.content?.toLowerCase().includes(keyword);
          
        return matchesSport && matchesSource && matchesKeyword;
      });
      
      setFilteredResults(results);
      setIsSearching(false);
    }, 400);
  };

  const handleReset = () => {
    setSearchParams({ sport: "", source: "", keyword: "" });
    setHasSearched(false);
    setFilteredResults([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const [visibleLimit, setVisibleLimit] = useState(12);

  const allArticles = useMemo(() => articlesData || [], [articlesData]);
  
  const topArticles = useMemo(() => {
    return [...allArticles].sort((a, b) => (b.importance_score || 0) - (a.importance_score || 0)).slice(0, visibleLimit);
  }, [allArticles, visibleLimit]);
  
  const carouselArticles = useMemo(() => {
    return [...allArticles].sort((a, b) => (b.importance_score || 0) - (a.importance_score || 0)).slice(0, 5);
  }, [allArticles]);

  const recentArticles = useMemo(() => {
    if (!allArticles.length) return [];
    
    // Sort all articles by absolute date first (most recent first)
    const sorted = [...allArticles].sort((a, b) => {
      const dateA = new Date(a.published_at || a.collected_at || 0);
      const dateB = new Date(b.published_at || b.collected_at || 0);
      return dateB - dateA;
    });

    // Grouping for diversification while preserving chronological order within groups
    const grouped = {};
    sorted.forEach(a => {
      const sid = a.source_id || "0";
      if (!grouped[sid]) grouped[sid] = [];
      grouped[sid].push(a);
    });

    const result = [];
    const ids = Object.keys(grouped);
    let i = 0;
    // Round-robin to ensure source diversity in the top results, 
    while (result.length < visibleLimit && result.length < sorted.length) {
      let addedInThisRound = false;
      ids.forEach(id => {
        if (grouped[id][i] && result.length < visibleLimit) {
          result.push(grouped[id][i]);
          addedInThisRound = true;
        }
      });
      if (!addedInThisRound) break; // Sécurité : plus aucun article disponible
      i++;
    }
    return result;
  }, [allArticles, visibleLimit]);

  const dynamicStats = [
    { label: "Articles total", value: statsData?.total_articles ?? statsData?.today_count ?? "42", icon: Newspaper, color: "text-accent" },
    { label: "Sources actives", value: statsData?.active_sources ?? "12", icon: Database, color: "text-sport-football" },
    { label: "Score IA moyen", value: statsData?.average_ai_score ? `${statsData.average_ai_score}%` : (statsData?.avg_score ? `${statsData.avg_score}%` : "85%"), icon: Zap, color: "text-sport-tennis" },
    { label: "Catégories", value: statsData?.covered_sports ?? statsData?.trend ?? "6", icon: TrendingUp, color: "text-sport-athletics" },
  ];

  return (<AppLayout>
    <div className="w-full space-y-10 pb-10">
      {/* Hero Carousel */}
      {!articlesLoading && !hasSearched && (carouselArticles.length > 0 ? (
        <NewsCarousel articles={carouselArticles} />
      ) : (
        <div className="gradient-hero rounded-2xl p-10 text-primary-foreground min-h-[350px] flex flex-col justify-center animate-in fade-in duration-700">
          <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">SportPulse AI</h1>
          <p className="text-primary-foreground/80 text-xl mb-8 max-w-2xl leading-relaxed">
            Votre agent IA de veille sportive. Collecte, analyse et synthèse automatisée des actualités sportives mondiales en temps réel.
          </p>
          <div className="flex gap-4">
            <Link to="/revue" className="inline-flex items-center gap-2 gradient-accent px-6 py-3 rounded-xl text-base font-bold text-accent-foreground hover:opacity-90 transition-all shadow-lg shadow-accent/20">
              Explorer la revue <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      ))}

      {/* Search Bar Section */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
              <Search className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-bold text-foreground">Recherche intelligente</h2>
              <p className="text-xs text-muted-foreground font-medium">Filtrez les actualités sportives en temps réel</p>
            </div>
          </div>
          {hasSearched && (
            <button onClick={handleReset} className="text-sm font-semibold text-accent hover:underline flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> Effacer les filtres
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
          {/* Sport */}
          <div className="md:col-span-3 space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
              <Trophy className="w-3 h-3 text-orange-400" /> Sport
            </label>
            <div className="relative group">
              <select 
                value={searchParams.sport} 
                onChange={e => setSearchParams(s => ({ ...s, sport: e.target.value }))}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:border-accent outline-none appearance-none cursor-pointer pr-10 transition-all group-hover:border-accent/50"
              >
                <option value="">Tous les sports</option>
                {availableSports.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground rotate-90 pointer-events-none" />
            </div>
          </div>

          {/* Source */}
          <div className="md:col-span-3 space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
              <Globe className="w-3 h-3 text-blue-400" /> Source
            </label>
            <div className="relative group">
              <select 
                value={searchParams.source} 
                onChange={e => setSearchParams(s => ({ ...s, source: e.target.value }))}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:border-accent outline-none appearance-none cursor-pointer pr-10 transition-all group-hover:border-accent/50"
              >
                <option value="">Toutes les sources</option>
                {availableSources.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground rotate-90 pointer-events-none" />
            </div>
          </div>

          {/* Keyword */}
          <div className="md:col-span-4 space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
              <Filter className="w-3 h-3 text-emerald-400" /> Mot-clé
            </label>
            <div className="relative group">
              <input 
                type="text" 
                placeholder="Ex: Mbappé, JO..." 
                value={searchParams.keyword}
                onChange={e => setSearchParams(s => ({ ...s, keyword: e.target.value }))}
                onKeyDown={handleKeyDown}
                className="w-full bg-background border border-border rounded-xl pl-4 pr-10 py-3 text-sm text-foreground focus:border-accent outline-none transition-all group-hover:border-accent/50 placeholder:text-muted-foreground/30"
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
            </div>
          </div>

          {/* Buttons */}
          <div className="md:col-span-2 flex gap-2">
            <button 
              onClick={handleSearch}
              disabled={articlesLoading || isSearching}
              className="flex-1 bg-accent text-white rounded-xl py-3 text-sm font-bold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Rechercher
            </button>
            <button 
              onClick={handleReset}
              className="aspect-square bg-muted text-muted-foreground rounded-xl p-3 hover:bg-muted/80 transition-all flex items-center justify-center border border-border"
              title="Réinitialiser"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {hasSearched && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-heading font-bold flex items-center gap-3">
              Résultats de recherche
              <span className="text-sm font-medium px-3 py-1 bg-accent/10 text-accent rounded-full">
                {filteredResults.length} {filteredResults.length > 1 ? "articles" : "article"} trouvé{filteredResults.length > 1 ? "s" : ""}
              </span>
            </h2>
          </div>
          
          {isSearching ? (
             <div className="flex flex-col items-center justify-center py-20 gap-4">
               <Loader2 className="w-10 h-10 text-accent animate-spin" />
               <p className="text-muted-foreground font-medium animate-pulse">Recherche des meilleurs articles...</p>
             </div>
          ) : filteredResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResults.map(a => <ArticleCard key={a.id || a.url} article={a} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-muted/30 rounded-3xl border-2 border-dashed border-border gap-4">
              <div className="bg-card p-4 rounded-2xl shadow-sm border border-border">
                <Info className="w-10 h-10 text-muted-foreground" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold">Aucun article trouvé</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-1">
                  Essayez d'ajuster vos filtres ou d'utiliser un mot-clé plus général.
                </p>
              </div>
              <button onClick={handleReset} className="mt-2 text-sm font-bold text-accent hover:underline">
                Réinitialiser la recherche
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stats (Hide when searching) */}
      {!hasSearched && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {dynamicStats.map(s => (<div key={s.label} className="bg-card rounded-lg shadow-card border border-border p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon className={`w-4 h-4 ${s.color}`} />
              <span className="text-xs text-muted-foreground font-medium">{s.label}</span>
            </div>
            <p className="text-2xl font-heading font-bold">{s.value}</p>
          </div>))}
        </div>
      )}

      {/* Top articles (Hide when searching) */}
      {!hasSearched && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-heading font-bold flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              Dernières actualités
            </h2>
            <Link to="/revue" className="inline-flex items-center gap-1 text-sm text-accent font-bold hover:underline">
              Voir toute la revue <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articlesLoading ? (
              [...Array(6)].map((_, i) => <div key={i} className="bg-card rounded-2xl border border-border h-64 animate-pulse" />)
            ) : recentArticles.length > 0 ? (
              recentArticles.map(a => <ArticleCard key={a.id || a.url} article={a} />)
            ) : (
              <p className="text-sm text-muted-foreground py-10">Aucune actualité pour le moment.</p>
            )}
          </div>

          {/* Load More Button */}
          {!articlesLoading && recentArticles.length < allArticles.length && (
            <div className="flex justify-center pt-4">
              <button 
                onClick={() => setVisibleLimit(prev => prev + 12)}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-card border border-border hover:bg-muted transition-all text-sm font-bold text-foreground shadow-sm"
              >
                Voir plus d'actualités
                <ArrowRight className="w-4 h-4 rotate-90" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  </AppLayout>);
}
