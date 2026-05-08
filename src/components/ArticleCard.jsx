import { useState } from "react";
import { ImportanceBadge, SportBadge } from "./Badges";
import { Bot, Calendar, ExternalLink } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { getImportanceLabel } from "@/lib/utils";

export function ArticleCard({ article }) {
  const [currentLang, setCurrentLang] = useState("fr");
  const [translatedSummary, setTranslatedSummary] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const sportName = article.sport || article.sport_category || article.category || "Sport";
  const sourceName = (typeof article.source === 'object' ? article.source?.name : article.source) || article.source_name || "Source";
  const sourceUrl = article.url || "#";
  const score = article.importance_score ?? article.aiScore ?? 0;

  const handleTranslate = async (langCode) => {
    if (langCode === "fr") {
      setTranslatedSummary(null);
      setCurrentLang("fr");
      return;
    }
    if (langCode === currentLang) return;
    try {
      setIsTranslating(true);
      const res = await apiClient.post("/ai/translate", { text: article.summary || article.content, target_lang: langCode });
      if (res.data?.translated_text) {
        setTranslatedSummary(res.data.translated_text);
        setCurrentLang(langCode);
      }
    } catch (e) { console.error(e); } finally { setIsTranslating(false); }
  };

  const formatDate = (dateVal) => {
    if (!dateVal) {
      const now = new Date();
      return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    }
    try {
      const d = new Date(dateVal);
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    } catch { 
      const now = new Date();
      return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`; 
    }
  };

  const displaySummary = translatedSummary || article.summary || article.content;

  return (
    <div className="group bg-[#0f172a]/60 rounded-xl border border-white/5 p-4 flex flex-col h-full hover:bg-[#0f172a]/80 transition-all duration-300">
      {/* Header: Badges & Score */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
            {sportName}
          </span>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            article.importance === 'haute' ? 'bg-orange-500/10 text-orange-500' : 'bg-emerald-500/10 text-emerald-500'
          }`}>
            {getImportanceLabel(article)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-orange-500">
          <Bot className="w-3.5 h-3.5" />
          {score}%
        </div>
      </div>

      {/* Image */}
      <div className="relative aspect-video mb-4 overflow-hidden rounded-lg bg-[#0f172a] border border-white/5 flex items-center justify-center">
        <img 
          src={article.image_url || "/placeholder.svg"} 
          alt="" 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth < 300) {
              e.currentTarget.classList.remove("object-cover", "w-full", "h-full");
              e.currentTarget.classList.add("object-contain", "w-auto", "h-full");
            }
          }}
          onError={(e) => {
            e.currentTarget.src = "/placeholder.svg";
            e.currentTarget.classList.remove("object-cover", "w-auto");
            e.currentTarget.classList.add("object-contain", "w-1/2", "h-1/2", "opacity-50");
          }}
        />
      </div>
      
      {/* Text Content */}
      <p className={`text-[13px] leading-relaxed text-gray-400 mb-6 line-clamp-3 flex-1 ${
        currentLang === 'ar' ? 'text-right font-arabic' : ''
      }`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
        {isTranslating ? "..." : displaySummary}
      </p>
      
      {/* Footer (Photo Match) */}
      <div className="flex items-center justify-between text-[10px] font-bold text-gray-500 pt-3 border-t border-white/5">
        <div className="flex items-center gap-4">
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white transition-colors">
            <ExternalLink className="w-3 h-3" />
            {sourceName}
          </a>

          {/* Language Selector in Footer */}
          <div className="flex items-center bg-black/20 rounded px-1 py-0.5 gap-2">
            {["ar", "fr", "en"].map((l) => (
              <button
                key={l}
                onClick={() => handleTranslate(l)}
                className={`uppercase px-1 ${currentLang === l ? "text-orange-500" : "hover:text-gray-300"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3" />
          {formatDate(article.published_at || article.published_date || article.collected_at)}
        </div>
      </div>
    </div>
  );
}
