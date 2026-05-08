import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { ArticleCard } from "@/components/ArticleCard";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
import { 
  Archive, X, Search, RotateCcw, Filter, 
  Trophy, Globe, Calendar, ArrowRight, Loader2, AlertCircle
} from "lucide-react";

export default function ArchivesPage() {
  const [searchParams, setSearchParams] = useState({
    sport: "",
    source: "",
    keyword: "",
    date: "",
    importance: ""
  });
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [filteredResults, setFilteredResults] = useState([]);

  // Fetch articles
  const { data: articles = [], isLoading: articlesLoading } = useQuery({
    queryKey: ['articles', 'archive'],
    queryFn: async () => {
      const { data } = await apiClient.get('/articles');
      return Array.isArray(data) ? data : (data.articles || data.items || []);
    }
  });

  // Fetch sports and sources for filters
  const { data: sportsData } = useQuery({
    queryKey: ['sports'],
    queryFn: async () => {
      const { data } = await apiClient.get('/sports');
      return data;
    }
  });

  const { data: sourcesData } = useQuery({
    queryKey: ['sources'],
    queryFn: async () => {
      const { data } = await apiClient.get('/sources');
      return data;
    }
  });

  // Helper to extract array from API response
  const getArrayData = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return data.sports || data.sources || data.items || [];
  };

  const availableSports = useMemo(() => {
    const rawSports = getArrayData(sportsData).map(s => s.nom || s);
    return [...new Set(rawSports)].sort();
  }, [sportsData]);

  const availableSources = useMemo(() => {
    const rawSources = getArrayData(sourcesData).map(s => s.name || s);
    return [...new Set(rawSources)].sort();
  }, [sourcesData]);

  const handleSearch = () => {
    setIsSearching(true);
    setHasSearched(true);
    
    setTimeout(() => {
      const results = articles.filter(article => {
        // Sport comparison
        const getSportName = (a) => {
          if (typeof a.sport === 'object' && a.sport?.nom) return a.sport.nom;
          return a.sport || a.sport_category || "";
        };
        const articleSport = getSportName(article).toLowerCase().trim();
        const selectedSport = searchParams.sport.toLowerCase().trim();
        const matchesSport = !selectedSport || articleSport === selectedSport || articleSport.includes(selectedSport);
        
        // Source comparison
        const articleSourceObj = article.source;
        const articleSourceName = (typeof articleSourceObj === 'object' ? articleSourceObj?.name : articleSourceObj || "").toString().toLowerCase();
        const selectedSource = searchParams.source.toLowerCase();
        const matchesSource = !selectedSource || articleSourceName === selectedSource;
        
        // Keyword comparison
        const keyword = searchParams.keyword.trim().toLowerCase();
        const matchesKeyword = !keyword || 
          article.title?.toLowerCase().includes(keyword) || 
          article.content?.toLowerCase().includes(keyword);

        // Date comparison
        let matchesDate = true;
        if (searchParams.date) {
          const articleDate = article.published_at || article.date;
          if (articleDate) {
            const dateStr = new Date(articleDate).toISOString().split('T')[0];
            matchesDate = dateStr === searchParams.date;
          } else {
            matchesDate = false;
          }
        }

        // Importance comparison
        let matchesImportance = true;
        if (searchParams.importance) {
          const score = article.importance_score || 0;
          if (searchParams.importance === "high") matchesImportance = score >= 80;
          else if (searchParams.importance === "medium") matchesImportance = score >= 40 && score < 80;
          else if (searchParams.importance === "low") matchesImportance = score < 40;
        }
          
        return matchesSport && matchesSource && matchesKeyword && matchesDate && matchesImportance;
      });
      
      setFilteredResults(results);
      setIsSearching(false);
    }, 400);
  };

  const handleReset = () => {
    setSearchParams({ sport: "", source: "", keyword: "", date: "", importance: "" });
    setHasSearched(false);
    setFilteredResults([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const displayArticles = hasSearched ? filteredResults : articles;

  return (
    <AppLayout>
      <div className="w-full space-y-8 pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-3">
              <Archive className="w-8 h-8 text-accent" />
              Archives
            </h1>
            <p className="text-muted-foreground mt-1 font-medium">Parcourez l'intégralité de la base de données SportPulse</p>
          </div>
          <div className="flex items-center gap-4 bg-card/50 px-4 py-2 rounded-xl border border-border">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">Total Articles</p>
              <p className="text-xl font-heading font-bold text-accent">{articles.length}</p>
            </div>
          </div>
        </div>

        {/* Recherche intelligente */}
        <div className="bg-card/40 backdrop-blur-sm border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-accent/10 p-2 rounded-lg">
                <Search className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-bold text-foreground">Recherche avancée</h2>
                <p className="text-xs text-muted-foreground font-medium">Exploration multicritère des archives</p>
              </div>
            </div>
            {hasSearched && (
              <button onClick={handleReset} className="text-sm font-semibold text-accent hover:underline flex items-center gap-1">
                <RotateCcw className="w-3 h-3" /> Effacer les filtres
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-10 gap-4 items-end">
            {/* Sport */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
                <Trophy className="w-3 h-3 text-orange-400" /> Sport
              </label>
              <select 
                value={searchParams.sport} 
                onChange={e => setSearchParams(s => ({ ...s, sport: e.target.value }))}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-all"
              >
                <option value="">Tous</option>
                {availableSports.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Source */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
                <Globe className="w-3 h-3 text-blue-400" /> Source
              </label>
              <select 
                value={searchParams.source} 
                onChange={e => setSearchParams(s => ({ ...s, source: e.target.value }))}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-all"
              >
                <option value="">Toutes</option>
                {availableSources.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Date */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
                <Calendar className="w-3 h-3 text-purple-400" /> Date
              </label>
              <input 
                type="date" 
                value={searchParams.date}
                onChange={e => setSearchParams(s => ({ ...s, date: e.target.value }))}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-all [color-scheme:dark]"
              />
            </div>

            {/* Importance */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
                <AlertCircle className="w-3 h-3 text-rose-400" /> Importance
              </label>
              <select 
                value={searchParams.importance} 
                onChange={e => setSearchParams(s => ({ ...s, importance: e.target.value }))}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:border-accent outline-none transition-all"
              >
                <option value="">Niveau</option>
                <option value="high">Haute (&gt;= 80%)</option>
                <option value="medium">Moyenne (40-80%)</option>
                <option value="low">Basse (&lt; 40%)</option>
              </select>
            </div>

            {/* Search Button */}
            <div className="md:col-span-2">
              <button 
                onClick={handleSearch}
                disabled={articlesLoading || isSearching}
                className="w-full bg-accent text-white rounded-xl py-3 text-sm font-bold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 disabled:opacity-50 h-[46px]"
              >
                {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Filtrer
              </button>
            </div>
          </div>
          
          {/* Keyword Field below filters for better layout */}
          <div className="mt-4 space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 ml-1">
              <Filter className="w-3 h-3 text-emerald-400" /> Rechercher par mots-clés
            </label>
            <div className="relative group">
              <input 
                type="text" 
                placeholder="Ex: Mercato, Ligue des champions, Kylian Mbappé..." 
                value={searchParams.keyword}
                onChange={e => setSearchParams(s => ({ ...s, keyword: e.target.value }))}
                onKeyDown={handleKeyDown}
                className="w-full bg-background border border-border rounded-xl pl-4 pr-10 py-3 text-sm focus:border-accent outline-none transition-all group-hover:border-accent/50 placeholder:text-muted-foreground/30"
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
            </div>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-muted-foreground font-medium">
            {articlesLoading ? "Chargement des archives..." : (
              hasSearched 
                ? `${filteredResults.length} résultat(s) trouvé(s) pour votre recherche`
                : `${articles.length} articles disponibles au total`
            )}
          </p>
        </div>

        {/* Articles Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articlesLoading ? (
            [...Array(9)].map((_, i) => (
              <div key={i} className="bg-card rounded-2xl border border-border h-72 animate-pulse" />
            ))
          ) : displayArticles.length > 0 ? (
            displayArticles.map(a => <ArticleCard key={a.id || a.url} article={a} />)
          ) : (
            <div className="col-span-full bg-card/20 border border-dashed border-border rounded-3xl py-20 text-center">
              <Archive className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
              <h3 className="text-xl font-heading font-bold text-foreground/50">Aucun résultat</h3>
              <p className="text-muted-foreground max-w-xs mx-auto mt-2">Nous n'avons trouvé aucun article correspondant à vos critères de recherche dans les archives.</p>
              <button onClick={handleReset} className="mt-6 text-accent font-bold hover:underline">Voir tous les articles</button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
