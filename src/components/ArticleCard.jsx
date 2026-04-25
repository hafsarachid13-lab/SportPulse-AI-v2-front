import { useState } from "react";
import { ImportanceBadge, SportBadge } from "./Badges";
import { Bot, Calendar, ExternalLink, Languages } from "lucide-react";
import apiClient from "@/lib/apiClient";

export function ArticleCard({ article }) {
  const [currentLang, setCurrentLang] = useState("fr");
  const [translatedSummary, setTranslatedSummary] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const sportName = article.sport || article.sport_category || article.category || "Sport";
  
  const getSourceFromUrl = (url) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return "Source inconnue";
    }
  };
  
  const sourceName = article.source || article.source_name || (article.url ? getSourceFromUrl(article.url) : "Source inconnue");
  const sourceUrl = article.url || article.source_url || article.original_url || "#";
  
  const rawSummary = article.summary || article.content || "Aucun résumé disponible.";
  const displaySummary = rawSummary.length > 250 ? rawSummary.substring(0, 250) + "..." : rawSummary;

  const handleTranslate = async (langCode) => {
    if (langCode === "fr") {
      setTranslatedSummary(null);
      setCurrentLang("fr");
      return;
    }

    if (langCode === currentLang) return;

    try {
      setIsTranslating(true);
      const response = await apiClient.post("/ai/translate", {
        text: displaySummary,
        target_lang: langCode
      });
      
      if (response.data?.translated_text) {
        setTranslatedSummary(response.data.translated_text);
        setCurrentLang(langCode);
      }
    } catch (error) {
      console.error("Erreur de traduction:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const imageUrl = article.image_url || "/placeholder.svg";

  return (
    <div className="bg-card rounded-lg shadow-card border border-border p-5 hover:shadow-elevated transition-shadow animate-fade-in text-card-foreground flex flex-col h-full">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex gap-2 flex-wrap">
          <SportBadge sport={sportName} />
          <ImportanceBadge importance={article.importance} />
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
            <Bot className="w-3.5 h-3.5 text-accent" />
            <span className="font-semibold text-accent">{article.importance_score ?? article.aiScore ?? 0}%</span>
          </div>
          <div className="flex bg-muted/50 rounded-lg p-0.5 border border-border">
            {[
              { code: "ar", label: "AR" },
              { code: "fr", label: "FR" },
              { code: "en", label: "EN" }
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleTranslate(lang.code)}
                disabled={isTranslating}
                className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-all ${
                  currentLang === lang.code
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative w-full aspect-video mb-4 overflow-hidden rounded-lg bg-muted flex items-center justify-center">
        <img 
          src={imageUrl} 
          alt={article.title || "Image de l'article"}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => { 
            e.target.onerror = null; 
            e.target.src = "/placeholder.svg"; 
          }}
        />
      </div>
      
      <p 
        className={`text-sm leading-relaxed mb-4 transition-all duration-300 flex-1 ${
          currentLang === "ar" ? "text-right font-arabic" : "text-left"
        } ${isTranslating ? "opacity-50" : "opacity-100"}`}
        dir={currentLang === "ar" ? "rtl" : "ltr"}
      >
        {translatedSummary || displaySummary}
      </p>
      
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 mt-auto border-t border-border/50">
        <div className="flex items-center gap-3">
          {sourceUrl !== "#" ? (
            <a 
              href={sourceUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1 hover:text-accent transition-colors font-medium"
            >
              <ExternalLink className="w-3 h-3" />
              {sourceName}
            </a>
          ) : (
            <span className="flex items-center gap-1">
              <ExternalLink className="w-3 h-3" />
              {sourceName}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {article.published_at ? new Date(article.published_at).toLocaleDateString() : (article.date || "—")}
          </span>
        </div>
        <Languages className="w-3.5 h-3.5 text-muted-foreground/50" />
      </div>
    </div>
  );
}

