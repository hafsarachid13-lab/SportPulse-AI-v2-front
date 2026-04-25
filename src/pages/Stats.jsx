import { AppLayout } from "@/components/AppLayout";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";

const PIE_COLORS = ["hsl(142, 60%, 45%)", "hsl(24, 95%, 53%)", "hsl(48, 95%, 50%)", "hsl(0, 70%, 50%)", "hsl(200, 80%, 50%)", "hsl(270, 60%, 55%)", "hsl(160, 60%, 45%)"];

export default function StatsPage() {
  const { data: articles = [], isLoading: articlesLoading } = useQuery({
    queryKey: ['articles', 'stats'],
    queryFn: async () => {
      const { data } = await apiClient.get('/articles');
      return Array.isArray(data) ? data : (data.articles || data.items || []);
    }
  });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['global-stats'],
    queryFn: async () => {
      const { data } = await apiClient.get('/stats');
      return data;
    }
  });

  // Process data for charts
  const sportCounts = (articles || []).reduce((acc, a) => {
    const s = a.sport || a.sport_category || "Inconnu";
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(sportCounts).map(([name, value]) => ({ name, value }));

  const importanceCounts = (articles || []).reduce((acc, a) => {
    const imp = a.importance || "normale";
    acc[imp] = (acc[imp] || 0) + 1;
    return acc;
  }, {});
  const impData = Object.entries(importanceCounts).map(([name, value]) => ({ name, value }));

  const dailyStats = statsData?.daily_stats || statsData?.chart_data || [];

  const avgScoreBySport = (articles || []).reduce((acc, a) => {
    const s = a.sport || a.sport_category || "Inconnu";
    const score = a.aiScore || a.importance_score || 0;
    if (!acc[s]) acc[s] = { total: 0, count: 0 };
    acc[s].total += score;
    acc[s].count += 1;
    return acc;
  }, {});
   
    return (<AppLayout>
      <div className="w-full space-y-6">
        <h1 className="text-2xl font-heading font-bold">Statistiques</h1>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-lg shadow-card border border-border p-5">
            <h2 className="text-base font-heading font-bold mb-4">Articles par jour</h2>
            <ResponsiveContainer width="100%" height={240}>
              {statsLoading ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Chargement...</div>
              ) : (
                <BarChart data={dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))"/>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))"/>
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))"/>
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}/>
                  <Bar dataKey="articles" fill="hsl(24, 95%, 53%)" radius={[4, 4, 0, 0]}/>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-lg shadow-card border border-border p-5">
            <h2 className="text-base font-heading font-bold mb-4">Répartition par sport</h2>
            <ResponsiveContainer width="100%" height={240}>
              {articlesLoading ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Chargement...</div>
              ) : (
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value" label={({ name }) => name}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]}/>)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}/>
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-lg shadow-card border border-border p-5">
            <h2 className="text-base font-heading font-bold mb-4">Par importance</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={impData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))"/>
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))"/>
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" width={80}/>
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}/>
                <Bar dataKey="value" fill="hsl(220, 60%, 20%)" radius={[0, 4, 4, 0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-lg shadow-card border border-border p-5">
            <h2 className="text-base font-heading font-bold mb-4">Score IA moyen par sport</h2>
            <div className="space-y-3">
              {articlesLoading ? (
                <p className="text-sm text-muted-foreground">Chargement...</p>
              ) : Object.entries(avgScoreBySport).length > 0 ? (
                Object.entries(avgScoreBySport).map(([sport, { total, count }]) => {
                  const avg = Math.round(total / count);
                  return (
                    <div key={sport} className="flex items-center gap-3">
                      <span className="text-sm w-28 shrink-0">{sport}</span>
                      <div className="flex-1 bg-muted rounded-full h-2.5 overflow-hidden">
                        <div className="h-full gradient-accent rounded-full transition-all" style={{ width: `${avg}%` }}/>
                      </div>
                      <span className="text-sm font-semibold w-10 text-right">{avg}%</span>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground">Pas encore de données IA.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>);
}
