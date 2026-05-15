import { useState, useEffect, useCallback, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchDashboardAnalytics } from "@/services/dashboardApi";
import { generateReview, exportReviewPDF, getDownloadUrl } from "@/services/reviewApi";
import { ArticleCard } from "@/components/ArticleCard";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area, LineChart, Line, Legend, LabelList
} from "recharts";
import {
  Filter, ChevronDown, ChevronUp, BarChart3, Zap, Globe, Activity,
  Download, Newspaper, Layers, ShieldCheck, TrendingUp, RefreshCcw, Loader2,
  Calendar, PieChart as PieChartIcon, LayoutDashboard, Brain
} from "lucide-react";
import { cn } from "@/lib/utils";

const CHART_COLORS = [
  "#ef4444", "#3b82f6", "#10b981", "#f97316", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f59e0b", "#6366f1", "#14b8a6",
];

const PIE_COLORS = ["#10b981", "#f97316", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6"];

function KpiCard({ icon: Icon, label, value, sub, color = "accent", delay = 0 }) {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-5 hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 animate-fade-in group" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-center justify-between mb-3">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-opacity-10 group-hover:scale-110 transition-transform", 
          color === "accent" ? "bg-accent text-accent" : 
          color === "blue" ? "bg-blue-500 text-blue-500" :
          color === "green" ? "bg-emerald-500 text-emerald-500" : "bg-purple-500 text-purple-500")}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-2xl font-heading font-bold text-foreground tracking-tight">{value}</p>
      <p className="text-sm text-muted-foreground mt-1 font-medium">{label}</p>
      {sub && <p className="text-xs text-muted-foreground/70 mt-0.5">{sub}</p>}
    </div>
  );
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {Icon && <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10"><Icon className="w-4 h-4 text-accent" /></div>}
      <h2 className="text-base font-heading font-bold text-foreground">{children}</h2>
    </div>
  );
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [filters, setFilters] = useState({ sport: "", source: "" });
  const [showFilters, setShowFilters] = useState(false);

  const { data: dash, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-analytics", filters],
    queryFn: () => fetchDashboardAnalytics(filters),
    staleTime: 60000,
    retry: 1,
  });

  const [pdfLoading, setPdfLoading] = useState(false);

  const genMutation = useMutation({
    mutationFn: generateReview,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["dashboard-analytics"] }); },
  });

  const handleExportPDF = async () => {
    try {
      setPdfLoading(true);
      const result = await exportReviewPDF();
      if (result?.filename) {
        window.open(getDownloadUrl(result.filename), "_blank");
      }
    } catch (e) {
      console.error("PDF export failed:", e);
    } finally {
      setPdfLoading(false);
    }
  };

  // Memoized data processing
  const processedData = useMemo(() => {
    if (!dash) return null;

    const kpis = dash.kpis || {};
    const sportData = (dash.sport_analytics?.sports || []).map(s => ({ 
      name: s.sport, 
      articles: s.article_count 
    }));
    
    const sourceData = (dash.source_distribution?.sources || []).slice(0, 8).map(s => ({ 
      name: s.name, 
      count: s.article_count 
    }));

    // Daily total data from backend by_hour and by_date_sport
    const rawByHour = dash.article_volume?.by_hour || {};
    const rawByDateSport = dash.article_volume?.by_date_sport || {};
    
    // Extract unique sports for the lines
    const uniqueSportsSet = new Set();
    Object.values(rawByDateSport).forEach(sportsObj => {
      Object.keys(sportsObj).forEach(sport => uniqueSportsSet.add(sport));
    });
    const uniqueSports = Array.from(uniqueSportsSet);

    const dailyTotalData = Object.entries(rawByHour).map(([date, count]) => {
      const dataPoint = { date, count }; // Keep count so BarChart won't break
      const sportCounts = rawByDateSport[date] || {};
      uniqueSports.forEach(sport => {
        dataPoint[sport] = sportCounts[sport] || 0;
      });
      return dataPoint;
    });

    // Credibility distribution
    const credDist = dash.credibility?.distribution || { high: 0, medium: 0, low: 0 };
    const credPie = [
      { name: "Haute", value: credDist.high, color: "#10b981" },
      { name: "Moyenne", value: credDist.medium, color: "#f59e0b" },
      { name: "Basse", value: credDist.low, color: "#ef4444" },
    ].filter(d => d.value > 0);

    // Importance categories
    const impDist = dash.importance?.distribution || { high: 0, medium: 0, low: 0 };
    const impCategories = [
      { name: "Haute", value: impDist.high },
      { name: "Moyenne", value: impDist.medium },
      { name: "Basse", value: impDist.low },
    ];

    // Radar metrics
    const impRadar = [
      { metric: "Articles", val: kpis.total_articles || 0 },
      { metric: "Sources", val: kpis.active_sources || 0 },
      { metric: "Sports", val: kpis.categories_count || 0 },
      { metric: "Crédibilité", val: Math.round((kpis.avg_credibility || 0) * 100) },
      { metric: "Importance", val: Math.round(kpis.avg_importance || 0) },
    ];

    // AI Scores
    const avgScores = (dash.sport_analytics?.sports || []).map(s => ({
      sport: s.sport,
      average: Math.round(s.avg_importance || 0)
    }));
    
    // Trending keywords: Fallback to entities if NLP keywords are empty
    const trendKw = (dash.trending?.trending_keywords?.length > 0) 
      ? dash.trending.trending_keywords 
      : (dash.trending?.trending_entities?.map(e => ({ keyword: e.entity, frequency: e.mentions })) || []);

    return {
      kpis,
      sportData,
      sourceData,
      dailyTotalData,
      credPie,
      impCategories,
      impRadar,
      avgScores,
      trendKw,
      uniqueSports,
      filters: dash.filters || { available_sports: [], available_sources: [] },
      recentArticles: dash.recent_articles || [],
      generatedDate: dash.summary?.generated_date
    };
  }, [dash]);

  // Chart tooltip style — theme-aware
  const tooltipStyle = {
    backgroundColor: "hsl(222 47% 14%)",
    border: "1px solid hsl(217 33% 22%)",
    borderRadius: 12,
    fontSize: 12,
    color: "hsl(210 40% 96%)",
    boxShadow: "0 8px 32px hsl(222 47% 5% / 0.4)",
  };

  const chartAxisProps = {
    tick: { fontSize: 11, fill: "hsl(215 20% 65%)" },
    stroke: "hsl(217 33% 22%)",
  };

  if (error && !dash) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
            <Zap className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-xl font-heading font-bold text-foreground">Aucune donnée disponible</h2>
          <p className="text-sm text-muted-foreground max-w-md text-center leading-relaxed">Générez votre première revue de presse pour alimenter le tableau de bord.</p>
          <button onClick={() => genMutation.mutate()} disabled={genMutation.isPending} className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent/90 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-accent/20">
            {genMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Génération...</> : <><RefreshCcw className="w-4 h-4" />Générer une revue</>}
          </button>
        </div>
      </AppLayout>
    );
  }

  const tabs = [
    { id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard },
    { id: "activity", label: "Activité & Temporel", icon: Calendar },
    { id: "impact", label: "Répartition & Impact", icon: PieChartIcon },
    { id: "ai", label: "Analyses IA", icon: Brain },
  ];

  return (
    <AppLayout>
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Tableau de bord analytique</h1>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-3">
              {processedData?.generatedDate ? `Dernière actualisation le ${new Date(processedData.generatedDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}` : "Chargement des données..."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportPDF}
              disabled={pdfLoading || !dash}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all duration-200 disabled:opacity-50"
            >
              {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 text-muted-foreground" />}
              Exporter PDF
            </button>
            <button onClick={() => setShowFilters(!showFilters)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all duration-200">
              <Filter className="w-4 h-4 text-muted-foreground" />
              Filtres
              {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            <button onClick={() => genMutation.mutate()} disabled={genMutation.isPending || isLoading} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent/90 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-accent/20">
              {(genMutation.isPending || isLoading) ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
              Actualiser
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-card rounded-2xl border border-border p-6 animate-in fade-in slide-in-from-top-2 duration-300 grid grid-cols-1 sm:grid-cols-3 gap-6 shadow-sm">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Sport</label>
              <select value={filters.sport} onChange={e => setFilters(f => ({ ...f, sport: e.target.value }))} className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm text-foreground focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all outline-none appearance-none cursor-pointer">
                <option value="">Tous les sports</option>
                {(processedData?.filters?.available_sports || []).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Source</label>
              <select value={filters.source} onChange={e => setFilters(f => ({ ...f, source: e.target.value }))} className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm text-foreground focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all outline-none appearance-none cursor-pointer">
                <option value="">Toutes les sources</option>
                {(processedData?.filters?.available_sources || []).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-border overflow-x-auto no-scrollbar gap-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 py-4 text-sm font-semibold transition-all relative whitespace-nowrap",
                activeTab === tab.id ? "text-accent" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full animate-in fade-in duration-300" />
              )}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
          
          {/* Tab: Overview */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => <div key={i} className="bg-card rounded-xl border border-border p-5 h-28 animate-pulse" />)}
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <KpiCard icon={Newspaper} label="Articles collectés (Semaine)" value={processedData?.kpis.total_articles ?? 0} delay={0} color="accent" />
                  <KpiCard icon={Globe} label="Sources actives" value={processedData?.kpis.active_sources ?? 0} sub={`${processedData?.kpis.categories_count ?? 0} catégories`} delay={100} color="blue" />
                  <KpiCard icon={Layers} label="Sports couverts" value={processedData?.kpis.categories_count ?? 0} delay={200} color="green" />
                  <KpiCard icon={Zap} label="Sport dominant" value={processedData?.kpis.top_sport ?? "—"} delay={300} color="purple" />
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card rounded-xl shadow-card border border-border p-6">
                  <SectionTitle icon={BarChart3}>Répartition par sport (Total)</SectionTitle>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={processedData?.sportData} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 22%)" />
                      <XAxis type="number" {...chartAxisProps} />
                      <YAxis dataKey="name" type="category" {...chartAxisProps} width={100} />
                      <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'hsl(217 33% 22% / 0.3)'}} />
                      <Bar dataKey="articles" radius={[0, 6, 6, 0]}>
                        <LabelList dataKey="articles" position="right" fill="hsl(215 20% 65%)" fontSize={10} offset={10} />
                        {processedData?.sportData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-card rounded-xl shadow-card border border-border p-6">
                  <SectionTitle icon={Calendar}>Articles par jour</SectionTitle>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={processedData?.dailyTotalData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 22%)" />
                      <XAxis dataKey="date" {...chartAxisProps} angle={-25} textAnchor="end" height={60} />
                      <YAxis {...chartAxisProps} />
                      <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'hsl(217 33% 22% / 0.3)'}} />
                      <Bar dataKey="count" name="Articles" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                        <LabelList dataKey="count" position="top" fill="#3b82f6" fontSize={10} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Activity */}
          {activeTab === "activity" && (
            <div className="space-y-6">
              <div className="bg-card rounded-xl shadow-card border border-border p-6">
                <SectionTitle icon={Activity}>Évolution temporelle des articles</SectionTitle>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={processedData?.dailyTotalData} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                    <CartesianGrid vertical={false} stroke="hsl(217 33% 22%)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" {...chartAxisProps} axisLine={{ stroke: '#000', strokeWidth: 2 }} tickLine={false} />
                    <YAxis {...chartAxisProps} axisLine={{ stroke: '#000', strokeWidth: 2 }} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: 12, paddingBottom: 20 }} />
                    {processedData?.uniqueSports?.map((sport, index) => (
                      <Line 
                        key={sport}
                        type="monotone" 
                        dataKey={sport} 
                        name={sport}
                        stroke={CHART_COLORS[index % CHART_COLORS.length]} 
                        strokeWidth={2}
                        dot={{ r: 3, fill: CHART_COLORS[index % CHART_COLORS.length], strokeWidth: 0 }}
                        activeDot={{ r: 5 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card rounded-xl shadow-card border border-border p-6">
                <SectionTitle icon={Globe}>Volume d'articles par source (Total)</SectionTitle>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={processedData?.sourceData}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 22%)" />
                    <XAxis dataKey="name" {...chartAxisProps} />
                    <YAxis {...chartAxisProps} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="count" stroke="#f97316" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2}>
                      <LabelList dataKey="count" position="top" fill="#f97316" fontSize={9} />
                    </Area>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Tab: Impact */}
          {activeTab === "impact" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-card rounded-xl shadow-card border border-border p-6 lg:col-span-1">
                <SectionTitle icon={ShieldCheck}>Crédibilité</SectionTitle>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie 
                      data={processedData?.credPie} 
                      cx="50%" cy="50%" 
                      innerRadius={60} 
                      outerRadius={85} 
                      paddingAngle={5} 
                      dataKey="value" 
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {processedData?.credPie.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card rounded-xl shadow-card border border-border p-6 lg:col-span-1">
                <SectionTitle icon={BarChart3}>Par catégorie d'importance</SectionTitle>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={processedData?.impCategories} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 22%)" />
                    <XAxis type="number" {...chartAxisProps} hide />
                    <YAxis dataKey="name" type="category" {...chartAxisProps} width={80} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{fill: 'hsl(217 33% 22% / 0.3)'}} />
                    <Bar dataKey="value" name="Articles" radius={[0, 4, 4, 0]}>
                      <LabelList dataKey="value" position="right" fill="hsl(215 20% 65%)" fontSize={10} offset={10} />
                      {processedData?.impCategories.map((_, i) => (
                        <Cell key={i} fill={["#ef4444", "#f59e0b", "#3b82f6", "#10b981"][i % 4]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card rounded-xl shadow-card border border-border p-6 lg:col-span-1">
                <SectionTitle icon={Activity}>Score d'influence</SectionTitle>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={processedData?.impRadar}>
                    <PolarGrid stroke="hsl(217 33% 22%)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "hsl(215 20% 65%)" }} stroke="hsl(217 33% 22%)" />
                    <PolarRadiusAxis tick={{ fontSize: 9, fill: "hsl(215 20% 65%)" }} stroke="hsl(217 33% 22%)" />
                    <Radar name="Influence" dataKey="val" stroke="#f97316" fill="#f97316" fillOpacity={0.2} strokeWidth={2} />
                    <Tooltip contentStyle={tooltipStyle} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Tab: AI */}
          {activeTab === "ai" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-xl shadow-card border border-border p-6">
                <SectionTitle icon={TrendingUp}>Mots-clés & Tendances</SectionTitle>
                <div className="space-y-4 h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                  {processedData?.trendKw.length > 0 ? processedData.trendKw.map((kw, i) => {
                    const maxFreq = processedData.trendKw[0]?.frequency || 1;
                    const pct = Math.max((kw.frequency / maxFreq) * 100, 5);
                    return (
                      <div key={i} className="group flex items-center gap-4 hover:bg-white/5 p-2 rounded-xl transition-all duration-200">
                        <span className="text-sm text-gray-300 w-28 truncate font-medium group-hover:text-orange-400">#{kw.keyword}</span>
                        <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-1000 ease-out" 
                            style={{ width: `${pct}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} 
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-500 w-8 text-right">{kw.frequency}</span>
                      </div>
                    );
                  }) : <p className="text-sm text-muted-foreground py-20 text-center italic">Aucune tendance identifiée. Cliquez sur Actualiser.</p>}
                </div>
              </div>

              <div className="bg-card rounded-xl shadow-card border border-border p-6">
                <SectionTitle icon={Brain}>Score d'importance moyen par sport</SectionTitle>
                <div className="space-y-5 h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                  {processedData?.avgScores.length > 0 ? processedData.avgScores.map((s, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        <span>{s.sport}</span>
                        <span className="text-accent">{s.average}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                        <div 
                          className="h-full bg-accent rounded-full transition-all duration-1000 ease-in-out shadow-[0_0_12px_rgba(249,115,22,0.4)]" 
                          style={{ width: `${s.average}%` }} 
                        />
                      </div>
                    </div>
                  )) : <p className="text-sm text-muted-foreground py-20 text-center italic">Calcul en cours...</p>}
                </div>
              </div>
            </div>
          )}

          {/* Recent Articles Section (Always visible at bottom) */}
          {processedData?.recentArticles.length > 0 && (
            <div className="space-y-6 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <SectionTitle icon={Newspaper}>Articles récents ({processedData.recentArticles.length})</SectionTitle>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {processedData.recentArticles.slice(0, 6).map((a, i) => (
                  <ArticleCard key={a.id || a.url || i} article={a} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
