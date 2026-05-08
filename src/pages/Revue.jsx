import { useState, useEffect, useRef } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchLatestReview, generateReview, exportReviewPDF, getDownloadUrl } from "@/services/reviewApi";
import {
  Calendar,
  RefreshCw,
  FileDown,
  Filter,
  ChevronDown,
  ExternalLink,
  Bot
} from "lucide-react";
import apiClient from "@/lib/apiClient";

const labels = {
  title: "Sports Press Review",
  articles: "articles",
  all_sports: "All Sports",
  regenerate: "Refresh",
  pdf: "Export PDF",
  loading: "Loading review...",
};

function formatDate(dateStr) {
  if (!dateStr) {
    const now = new Date();
    return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
  }
  try {
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  } catch { 
    const now = new Date();
    return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`; 
  }
}

const ArticleCard = ({ article }) => {
  const [currentLang, setCurrentLang] = useState("fr");
  const [translations, setTranslations] = useState({ title: null, summary: null });
  const [isTranslating, setIsTranslating] = useState(false);

  const rawScore = article.importance_score || 0;
  const score = rawScore <= 1 ? Math.round(rawScore * 100) : Math.round(rawScore);
  
  const handleTranslate = async (langCode) => {
    if (langCode === "fr") {
      setTranslations({ title: null, summary: null });
      setCurrentLang("fr");
      return;
    }
    try {
      setIsTranslating(true);
      const resTitle = await apiClient.post("/ai/translate", { text: article.title, target_lang: langCode });
      const resSum = await apiClient.post("/ai/translate", { text: article.summary, target_lang: langCode });
      setTranslations({ title: resTitle.data?.translated_text, summary: resSum.data?.translated_text });
      setCurrentLang(langCode);
    } catch (e) { console.error(e); } finally { setIsTranslating(false); }
  };

  const sourceName = (article.source || "Unknown Source");
  const dateStr = formatDate(article.published_at || article.published_date || article.collected_at || article.date);

  return (
    <article className="group bg-[#0f172a]/60 rounded-xl border border-white/5 p-4 flex flex-col h-full hover:bg-[#0f172a]/80 transition-all duration-300">
      {/* Header: Badges & Score */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500 uppercase">
            {article.sport}
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
            basse
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-orange-500">
          <Bot className="w-3.5 h-3.5" />
          {score}%
        </div>
      </div>

      {/* Image (Same aspect as Archives) */}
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

      {/* Content */}
      <div className="flex flex-col flex-1 gap-2">
        <h3 className={`text-[15px] font-bold text-white leading-tight line-clamp-2 ${currentLang === 'ar' ? 'text-right font-arabic' : ''}`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
          {translations.title || article.title}
        </h3>

        <p className={`text-[13px] leading-relaxed text-gray-400 mb-6 line-clamp-3 flex-1 ${currentLang === 'ar' ? 'text-right font-arabic' : ''}`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
          {isTranslating ? "..." : (translations.summary || article.summary)}
        </p>

        {/* Footer (Same size and gap as Archives/Home) */}
        <div className="flex items-center justify-between text-[10px] font-bold text-gray-500 pt-3 mt-auto border-t border-white/5">
          <div className="flex items-center gap-4">
            <a href={article.url || "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <ExternalLink className="w-3 h-3" />
              {sourceName}
            </a>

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
            {dateStr}
          </div>
        </div>
      </div>
    </article>
  );
};

function SportGroupHeader({ sport, count }) {
  return (
    <div className="mb-6 mt-4">
      <h2 className="text-[18px] font-bold text-white">
        {sport} <span className="text-gray-500 font-normal text-[14px]">({count} articles)</span>
      </h2>
    </div>
  );
}

export default function RevuePage() {
  const queryClient = useQueryClient();
  const [sportFilter, setSportFilter] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const { data: review, isLoading } = useQuery({
    queryKey: ["review-latest", sportFilter],
    queryFn: async () => {
      const data = await fetchLatestReview(sportFilter === "" ? null : sportFilter);
      return data;
    },
  });

  const handleRefresh = async () => {
    try {
      setIsRegenerating(true);
      await generateReview(sportFilter === "" ? null : sportFilter);
      queryClient.invalidateQueries(["review-latest"]);
    } catch (e) {
      console.error("Regeneration error:", e);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleExportPDF = async () => {
    if (!review) return;
    try {
      setPdfLoading(true);
      const result = await exportReviewPDF();
      if (result && result.filename) {
        window.open(getDownloadUrl(result.filename), '_blank');
      }
    } catch (e) { 
      console.error("PDF Export Error:", e); 
    } finally { 
      setPdfLoading(false); 
    }
  };

  const allArticles = review?.articles || [];
  const groupedBySport = allArticles.reduce((acc, art) => {
    let sport = art.sport || "Divers";
    if (!acc[sport]) acc[sport] = [];
    acc[sport].push(art);
    return acc;
  }, {});

  const sportGroups = Object.entries(groupedBySport).sort(([nameA], [nameB]) => {
    if (nameA === "Divers") return 1;
    if (nameB === "Divers") return -1;
    return 0;
  });

  return (
    <AppLayout>
      <div className="w-full space-y-10 pb-20 px-4">
        {/* HEADER AREA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-white tracking-tight">{labels.title}</h1>
            <div className="flex flex-wrap items-center gap-2 text-gray-500 text-[13px] font-medium">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(review?.date || new Date().toISOString())}</span>
              <span className="mx-1 text-gray-700">•</span>
              <span>{allArticles.length} {labels.articles}</span>
              <span className="mx-1 text-gray-700">•</span>
              <span className="text-orange-500/80 font-semibold bg-orange-500/5 px-2 py-0.5 rounded-full border border-orange-500/10">Sélection des dernières 48 heures</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a1f2e] border border-white/10 hover:bg-white/10 transition-all text-xs font-bold text-white"
              >
                <Filter className="w-3.5 h-3.5" />
                {sportFilter || labels.all_sports}
                <ChevronDown className={`w-3 h-3 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#1a1f2e] border border-white/10 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-1">
                  <button 
                    onClick={() => { setSportFilter(""); setDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2 text-[13px] text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
                  >
                    {labels.all_sports}
                  </button>
                  {["Football", "Basketball", "Tennis", "Rugby", "Cyclisme", "Combat"].map((s) => (
                    <button 
                      key={s}
                      onClick={() => { setSportFilter(s); setDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-[13px] transition-colors ${
                        sportFilter === s ? "text-orange-500 bg-orange-500/5" : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={handleExportPDF} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a1f2e] border border-white/10 hover:bg-white/10 transition-all text-xs font-bold text-white">
              <FileDown className="w-3.5 h-3.5" />
              {labels.pdf}
            </button>

            <button 
              onClick={handleRefresh} 
              disabled={isRegenerating}
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-[#ff7a1a] hover:bg-[#ff7a1a]/90 transition-all text-xs font-bold text-white disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
              {isRegenerating ? "Generating..." : labels.regenerate}
            </button>
          </div>
        </div>

        <div className="h-px bg-white/5" />


        {isLoading ? (
          <div className="text-center py-20 text-gray-500 animate-pulse">{labels.loading}</div>
        ) : (
          <div className="space-y-12">
            {sportGroups.map(([sport, articles]) => (
              <section key={sport}>
                <SportGroupHeader sport={sport} count={articles.length} />
                {/* Unified Gap and Grid to match Archives */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {articles.map((a, i) => (
                    <ArticleCard key={a.id || i} article={a} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
