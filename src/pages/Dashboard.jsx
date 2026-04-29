import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchDashboardAnalytics } from "@/services/dashboardApi";
import { generateReview } from "@/services/reviewApi";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area,
} from "recharts";
import {
  Newspaper, TrendingUp, ShieldCheck, Layers, RefreshCcw, Loader2,
  Filter, ChevronDown, ChevronUp, BarChart3, Zap, Globe, Activity,
} from "lucide-react";

const CHART_COLORS = [
  "#f97316","#3b82f6","#10b981","#ef4444","#8b5cf6",
  "#ec4899","#06b6d4","#f59e0b","#6366f1","#14b8a6",
];

function KpiCard({ icon: Icon, label, value, sub, color = "accent", delay = 0 }) {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-5 hover:shadow-elevated transition-all duration-300 animate-fade-in group" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-center justify-between mb-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${color}/10 group-hover:scale-110 transition-transform`}>
          <Icon className={`w-5 h-5 text-${color}`} />
        </div>
      </div>
      <p className="text-2xl font-heading font-bold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
      {sub && <p className="text-[11px] text-muted-foreground/70 mt-0.5">{sub}</p>}
    </div>
  );
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      {Icon && <Icon className="w-5 h-5 text-accent" />}
      <h2 className="text-base font-heading font-bold">{children}</h2>
    </div>
  );
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ sport: "", source: "" });
  const [showFilters, setShowFilters] = useState(false);

  const { data: dash, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-analytics", filters],
    queryFn: () => fetchDashboardAnalytics(filters),
    staleTime: 60000,
    retry: 1,
  });

  const genMutation = useMutation({
    mutationFn: generateReview,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["dashboard-analytics"] }); },
  });

  const kpis = dash?.kpis || {};
  const sportData = (dash?.sport_analytics?.sports || []).map(s => ({ name: s.sport, articles: s.article_count }));
  const sourceData = (dash?.source_distribution?.sources || []).slice(0, 8).map(s => ({ name: s.name, count: s.article_count }));
  const credDist = dash?.credibility?.distribution || { high: 0, medium: 0, low: 0 };
  const credPie = [
    { name: "High", value: credDist.high, color: "#10b981" },
    { name: "Medium", value: credDist.medium, color: "#f59e0b" },
    { name: "Low", value: credDist.low, color: "#ef4444" },
  ].filter(d => d.value > 0);
  const trendKw = (dash?.trending?.trending_keywords || []).slice(0, 10);
  const impRadar = [
    { metric: "Articles", val: kpis.total_articles || 0 },
    { metric: "Sources", val: kpis.active_sources || 0 },
    { metric: "Sports", val: kpis.categories_count || 0 },
  ];
  const filterOptions = dash?.filters || {};

  if (error && !dash) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="text-center space-y-3">
            <Zap className="w-12 h-12 text-accent mx-auto" />
            <h2 className="text-xl font-heading font-bold">No Review Data Available</h2>
            <p className="text-sm text-muted-foreground max-w-md">Generate your first press review to populate the dashboard with live analytics.</p>
            <button onClick={() => genMutation.mutate()} disabled={genMutation.isPending} className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent/90 transition-colors disabled:opacity-50">
              {genMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Generating...</> : <><RefreshCcw className="w-4 h-4" />Generate Review</>}
            </button>
          </div>
          {genMutation.isError && <p className="text-sm text-red-500">Error: {genMutation.error?.response?.data?.detail || genMutation.error?.message}</p>}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-heading font-bold">Tableau de bord analytique</h1>
            <p className="text-sm text-muted-foreground">{dash?.summary?.generated_date ? `Revue du ${new Date(dash.summary.generated_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}` : "Chargement..."}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowFilters(!showFilters)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
              <Filter className="w-4 h-4" />{showFilters ? "Masquer" : "Filtres"}{showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            <button onClick={() => genMutation.mutate()} disabled={genMutation.isPending || isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent/90 transition-colors disabled:opacity-50">
              {(genMutation.isPending || isLoading) ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
              {genMutation.isPending ? "Génération..." : "Actualiser"}
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-card rounded-xl border border-border p-4 animate-fade-in grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Sport</label>
              <select value={filters.sport} onChange={e => setFilters(f => ({ ...f, sport: e.target.value }))} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm">
                <option value="">Tous les sports</option>
                {(filterOptions.available_sports || []).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">Source</label>
              <select value={filters.source} onChange={e => setFilters(f => ({ ...f, source: e.target.value }))} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm">
                <option value="">Toutes les sources</option>
                {(filterOptions.available_sources || []).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}


        {/* KPI Cards */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="bg-card rounded-xl border border-border p-5 h-28 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={Newspaper} label="Articles collectés" value={kpis.total_articles ?? 0} delay={0} />
            <KpiCard icon={Globe} label="Sources actives" value={kpis.active_sources ?? 0} sub={`${kpis.categories_count ?? 0} catégories`} delay={80} />
            <KpiCard icon={Layers} label="Catégories" value={kpis.categories_count ?? 0} delay={160} />
            <KpiCard icon={Zap} label="Sport dominant" value={kpis.top_sport ?? "—"} delay={240} />
          </div>
        )}

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Articles per Sport */}
          <div className="bg-card rounded-xl shadow-card border border-border p-5">
            <SectionTitle icon={BarChart3}>Articles par sport</SectionTitle>
            {sportData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={sportData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={100} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="articles" radius={[0, 6, 6, 0]}>
                    {sportData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-muted-foreground py-8 text-center">Aucune donnée</p>}
          </div>

          {/* Source Reliability */}
          <div className="bg-card rounded-xl shadow-card border border-border p-5">
            <SectionTitle icon={ShieldCheck}>Fiabilité des sources</SectionTitle>
            {sourceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={sourceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" angle={-25} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="credibility" name="Crédibilité %" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-muted-foreground py-8 text-center">Aucune donnée</p>}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Credibility Distribution Pie */}
          <div className="bg-card rounded-xl shadow-card border border-border p-5">
            <SectionTitle icon={ShieldCheck}>Distribution crédibilité</SectionTitle>
            {credPie.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={credPie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {credPie.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-muted-foreground py-8 text-center">Aucune donnée</p>}
          </div>

          {/* Importance Radar */}
          <div className="bg-card rounded-xl shadow-card border border-border p-5">
            <SectionTitle icon={Activity}>Score d'importance</SectionTitle>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={impRadar}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <PolarRadiusAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                <Radar dataKey="val" stroke="#f97316" fill="#f97316" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Trending Topics */}
          <div className="bg-card rounded-xl shadow-card border border-border p-5">
            <SectionTitle icon={TrendingUp}>Sujets tendance</SectionTitle>
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {trendKw.length > 0 ? trendKw.map((kw, i) => {
                const maxFreq = trendKw[0]?.frequency || 1;
                const pct = Math.max((kw.frequency / maxFreq) * 100, 8);
                return (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-20 truncate font-medium">{kw.keyword}</span>
                    <div className="flex-1 bg-muted rounded-full h-2.5 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                    </div>
                    <span className="text-xs text-muted-foreground w-6 text-right">{kw.frequency}</span>
                  </div>
                );
              }) : <p className="text-sm text-muted-foreground py-4 text-center">Aucun mot-clé</p>}
            </div>
          </div>
        </div>

        {/* Source volume area chart */}
        {sourceData.length > 0 && (
          <div className="bg-card rounded-xl shadow-card border border-border p-5">
            <SectionTitle icon={BarChart3}>Volume d'articles par source</SectionTitle>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="count" stroke="#f97316" fill="#f97316" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
