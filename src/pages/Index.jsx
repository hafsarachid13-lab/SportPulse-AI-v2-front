import { AppLayout } from "@/components/AppLayout";
import { ArticleCard } from "@/components/ArticleCard";
import { Newspaper, TrendingUp, Database, Zap, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
const stats = [
  { label: "Articles aujourd'hui", value: "52", icon: Newspaper, color: "text-accent" },
  { label: "Sources actives", value: "6", icon: Database, color: "text-sport-football" },
  { label: "Score IA moyen", value: "87%", icon: Zap, color: "text-sport-tennis" },
  { label: "Tendance", value: "+15%", icon: TrendingUp, color: "text-sport-athletics" },
];
export default function HomePage() {
  const { data: articlesData, isLoading } = useQuery({
    queryKey: ['articles', 'top'],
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

  const topArticles = (articlesData || []).filter(a => a.importance === "haute").slice(0, 3);
  
  const dynamicStats = [
    { label: "Articles aujourd'hui", value: statsData?.today_count ?? statsData?.articles_today ?? "...", icon: Newspaper, color: "text-accent" },
    { label: "Sources actives", value: statsData?.active_sources ?? "...", icon: Database, color: "text-sport-football" },
    { label: "Score IA moyen", value: statsData?.avg_score ? `${statsData.avg_score}%` : "...", icon: Zap, color: "text-sport-tennis" },
    { label: "Tendance", value: statsData?.trend ?? "...", icon: TrendingUp, color: "text-sport-athletics" },
  ];
  return (<AppLayout>
    <div className="w-full space-y-8">
      {/* Hero */}
      <div className="gradient-hero rounded-xl p-8 text-primary-foreground">
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">SportVeille</h1>
        <p className="text-primary-foreground/70 text-lg mb-6 max-w-xl">
          Votre agent IA de veille sportive. Collecte, analyse et synthèse automatisée des actualités sportives.
        </p>
        <div className="flex gap-3">
          <Link to="/revue" className="inline-flex items-center gap-2 gradient-accent px-5 py-2.5 rounded-lg text-sm font-semibold text-accent-foreground hover:opacity-90 transition-opacity">
            Revue du jour <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/dashboard" className="inline-flex items-center gap-2 bg-primary-foreground/10 border border-primary-foreground/20 px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground hover:bg-primary-foreground/20 transition-colors">
            Tableau de bord
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {dynamicStats.map(s => (<div key={s.label} className="bg-card rounded-lg shadow-card border border-border p-4">
          <div className="flex items-center gap-2 mb-2">
            <s.icon className={`w-4 h-4 ${s.color}`} />
            <span className="text-xs text-muted-foreground font-medium">{s.label}</span>
          </div>
          <p className="text-2xl font-heading font-bold">{s.value}</p>
        </div>))}
      </div>

      {/* Top articles */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-heading font-bold">Articles importants</h2>
          <Link to="/revue" className="text-sm text-accent font-semibold hover:underline">Voir tout →</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Chargement des articles...</p>
          ) : topArticles.length > 0 ? (
            topArticles.map(a => <ArticleCard key={a.id} article={a} />)
          ) : (
            <p className="text-sm text-muted-foreground">Aucun article important pour le moment.</p>
          )}
        </div>
      </div>
    </div>
  </AppLayout>);
}
