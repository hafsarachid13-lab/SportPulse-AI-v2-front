import { AppLayout } from "@/components/AppLayout";
import { mockArticles, mockDailyStats } from "@/data/mockData";
import { ArticleCard } from "@/components/ArticleCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Newspaper, TrendingUp, Database, Bot } from "lucide-react";
const statCards = [
    { label: "Total articles", value: "271", delta: "+52 aujourd'hui", icon: Newspaper },
    { label: "Sources actives", value: "5/6", delta: "1 indisponible", icon: Database },
    { label: "Score IA moyen", value: "76%", delta: "+3% vs hier", icon: Bot },
    { label: "Sports couverts", value: "7", delta: "Tous actifs", icon: TrendingUp },
];
export default function DashboardPage() {
    return (<AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-2xl font-heading font-bold">Tableau de bord</h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(s => (<div key={s.label} className="bg-card rounded-lg shadow-card border border-border p-4">
              <div className="flex items-center gap-2 mb-1">
                <s.icon className="w-4 h-4 text-accent"/>
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </div>
              <p className="text-2xl font-heading font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.delta}</p>
            </div>))}
        </div>

        <div className="bg-card rounded-lg shadow-card border border-border p-5">
          <h2 className="text-base font-heading font-bold mb-4">Articles collectés (7 jours)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={mockDailyStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))"/>
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))"/>
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))"/>
              <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}/>
              <Bar dataKey="articles" fill="hsl(24, 95%, 53%)" radius={[4, 4, 0, 0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h2 className="text-base font-heading font-bold mb-3">Derniers articles</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {mockArticles.slice(0, 4).map(a => <ArticleCard key={a.id} article={a}/>)}
          </div>
        </div>
      </div>
    </AppLayout>);
}
