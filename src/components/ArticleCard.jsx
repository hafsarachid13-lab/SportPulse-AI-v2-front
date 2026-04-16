import { ImportanceBadge, SportBadge } from "./Badges";
import { Bot, Calendar, ExternalLink } from "lucide-react";
export function ArticleCard({ article }) {
    return (<div className="bg-card rounded-lg shadow-card border border-border p-5 hover:shadow-elevated transition-shadow animate-fade-in">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex gap-2 flex-wrap">
          <SportBadge sport={article.sport}/>
          <ImportanceBadge importance={article.importance}/>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
          <Bot className="w-3.5 h-3.5 text-accent"/>
          <span className="font-semibold text-accent">{article.aiScore}%</span>
        </div>
      </div>
      <h3 className="font-heading text-base font-bold leading-tight mb-2 text-card-foreground">{article.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed mb-4">{article.summary}</p>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><ExternalLink className="w-3 h-3"/>{article.source}</span>
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/>{article.date}</span>
        </div>
        <div className="flex gap-1">
          {article.tags.slice(0, 2).map(t => (<span key={t} className="bg-muted px-2 py-0.5 rounded text-[10px] font-medium">{t}</span>))}
        </div>
      </div>
    </div>);
}
