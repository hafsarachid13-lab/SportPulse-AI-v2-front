import { useState } from "react";
import { Bot, Calendar, ExternalLink } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { getImportanceLabel } from "@/lib/utils";

export function ArticleCard({ article, hideTitle = false }) {
  const originalLang = article.langue || article.language || "fr";
  const [currentLang, setCurrentLang] = useState(originalLang);
  const [translations, setTranslations] = useState({ title: null, summary: null });
  const [isTranslating, setIsTranslating] = useState(false);

  const sportName = article.sport || article.sport_category || article.category || "Football";
  const sourceName = (typeof article.source === 'object' ? article.source?.name : article.source) || article.source_name || "Source";
  const sourceUrl = article.url || "#";
  const rawScore = article.importance_score ?? article.aiScore ?? 0;
  const score = rawScore <= 1 ? Math.round(rawScore * 100) : Math.round(rawScore);

  const handleTranslate = async (langCode) => {
    if (langCode === originalLang) {
      setTranslations({ title: null, summary: null });
      setCurrentLang(originalLang);
      return;
    }
    if (langCode === currentLang) return;
    try {
      setIsTranslating(true);
      const resTitle = await apiClient.post("/ai/translate", { text: article.title, target_lang: langCode });
      const resSum = await apiClient.post("/ai/translate", { text: article.summary || article.content, target_lang: langCode });
      setTranslations({ 
        title: resTitle.data?.translated_text, 
        summary: resSum.data?.translated_text 
      });
      setCurrentLang(langCode);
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

  const importanceLabel = getImportanceLabel(article) || "normale";

  return (
    <article className="group bg-[#0f172a]/60 rounded-2xl border border-white/5 flex flex-col h-full hover:bg-[#0f172a]/80 transition-all duration-300 shadow-xl overflow-hidden">
      {/* Full-width Image Container (No margins) */}
      <div className="relative aspect-video overflow-hidden bg-black/40 border-b border-white/5">
        <img
          src={article.image_url || "/placeholder.svg"}
          alt=""
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
        />
      </div>

      {/* Content Area (With Padding) */}
      <div className="p-5 flex flex-col flex-1">
        {/* Badges & Score */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-md text-[11px] font-bold bg-[#064e3b]/30 text-[#10b981] border border-[#10b981]/20">
              {sportName}
            </span>
            <span className={`px-3 py-1 rounded-md text-[11px] font-bold border ${
              importanceLabel === 'haute' 
                ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' 
                : 'bg-[#1e293b]/50 text-[#94a3b8] border-[#94a3b8]/10'
            }`}>
              {importanceLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-orange-500 bg-orange-500/5 px-2.5 py-1 rounded-lg">
            <Bot className="w-3.5 h-3.5" />
            {score}%
          </div>
        </div>

        <div className="flex flex-col flex-1 gap-3">
          {!hideTitle && (
            <h3 className={`text-[16px] font-bold text-white leading-snug line-clamp-2 ${currentLang === 'ar' ? 'text-right font-arabic' : ''}`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
              {translations.title || article.title}
            </h3>
          )}

          <p className={`text-[13px] leading-relaxed text-gray-400 line-clamp-3 flex-1 ${currentLang === 'ar' ? 'text-right font-arabic' : ''}`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
            {isTranslating ? "..." : (translations.summary || article.summary || article.content)}
          </p>

          {/* Footer Area */}
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 pt-4 mt-2 border-t border-white/5">
            <div className="flex items-center gap-5">
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white transition-colors">
                <ExternalLink className="w-3.5 h-3.5" />
                {sourceName}
              </a>

              <div className="flex items-center bg-black/40 rounded-lg p-1 gap-1 border border-white/5">
                {["ar", "fr", "en", "es"].map((l) => (
                  <button
                    key={l}
                    onClick={() => handleTranslate(l)}
                    className={`uppercase px-2 py-0.5 rounded transition-all ${currentLang === l ? "bg-orange-500 text-white shadow-lg" : "hover:text-white hover:bg-white/5"}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-gray-500">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(article.published_at || article.published_date || article.collected_at)}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

