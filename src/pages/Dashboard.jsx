import { AppLayout } from "@/components/AppLayout";
import { useQuery } from "@tanstack/react-query";
import { fetchArticles } from "@/services/articlesApi";
import { ArticleCard } from "@/components/ArticleCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Newspaper, TrendingUp, Database, Bot } from "lucide-react";
import apiClient from "@/lib/apiClient";
export default function DashboardPage() {
  const { data: articlesPayload = [], isLoading: articlesLoading } = useQuery({
    queryKey: ['articles', 'recent'],
    queryFn: () => fetchArticles({ limit: 4 }),
  });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const { data } = await apiClient.get('/stats');
      return data;
    }
  });

  const articles = Array.isArray(articlesPayload) ? articlesPayload : (articlesPayload.items || []);
  
  const dailyStats = statsData?.daily_stats || statsData?.chart_data || [];

  const statCards = [
    { 
      label: "Total articles", 
      value: statsData?.total_articles?.toString() ?? statsData?.total?.toString() ?? "...", 
      delta: statsData?.today_count ? `+${statsData.today_count} aujourd'hui` : "Base réelle", 
      icon: Newspaper 
    },
    { 
      label: "Sources actives", 
      value: statsData?.active_sources?.toString() ?? "...", 
      delta: statsData?.inactive_sources ? `${statsData.inactive_sources} indisponible` : "Toutes actives", 
      icon: Database 
    },
    { 
      label: "Score IA moyen", 
      value: statsData?.avg_score ? `${statsData.avg_score}%` : "...", 
      delta: statsData?.score_delta ?? "Stable", 
      icon: Bot 
    },
    { 
      label: "Sports couverts", 
      value: statsData?.sports_count?.toString() ?? "...", 
      delta: "Tous actifs", 
      icon: TrendingUp 
    },
  ];

  return (<AppLayout>
    <div className="w-full space-y-6">
      <h1 className="text-2xl font-heading font-bold">Tableau de bord</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(s => (<div key={s.label} className="bg-card rounded-lg shadow-card border border-border p-4">
          <div className="flex items-center gap-2 mb-1">
            <s.icon className="w-4 h-4 text-accent" />
            <span className="text-xs text-muted-foreground">{s.label}</span>
          </div>
          <p className="text-2xl font-heading font-bold">{s.value}</p>
          <p className="text-xs text-muted-foreground mt-1">{s.delta}</p>
        </div>))}
      </div>

      <div className="bg-card rounded-lg shadow-card border border-border p-5">
        <h2 className="text-base font-heading font-bold mb-4">Articles collectés (7 jours)</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={dailyStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
            <Bar dataKey="articles" fill="hsl(24, 95%, 53%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h2 className="text-base font-heading font-bold mb-3">Derniers articles</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {articlesLoading ? (
            <p className="text-muted-foreground text-sm">Chargement des articles...</p>
          ) : articles.length > 0 ? (
            articles.slice(0, 4).map(a => <ArticleCard key={a.id} article={a} />)
          ) : (
            <p className="text-muted-foreground text-sm">Aucun article trouvé.</p>
          )}
        </div>
      </div>
    </div>
  </AppLayout>);
}
