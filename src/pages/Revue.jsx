import { useState, useCallback, useEffect, useRef } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchLatestReview,
  generateReview,
  exportReviewPDF,
  getDownloadUrl,
} from "@/services/reviewApi";
import {
  Calendar,
  RefreshCcw,
  Loader2,
  Download,
  Zap,
  Newspaper,
  Globe,
  ExternalLink,
  Filter,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import apiClient from "@/lib/apiClient";

// ─── UI labels (French only) ────────────────────────────────────
const labels = {
  title: "Revue de presse sportive",
  articles: "Articles",
  sources: "Sources",
  all_sports: "Tous les sports",
  regenerate: "Régénérer",
  generating: "Génération…",
  loading: "Chargement de la revue…",
  no_review: "Aucune revue disponible",
  no_review_desc: "Générez votre première revue de presse pour voir les résultats.",
  generate: "Générer la revue",
  read_more: "Lire l'article",
  pdf: "PDF",
  no_articles: "Aucun article disponible",
  no_articles_desc: "Cliquez sur Régénérer pour rafraîchir les données.",
};

// ─── Sport emoji ───────────────────────────────────────────────
const SPORT_EMOJI = {
  Football: "⚽",
  Basketball: "🏀",
  Tennis: "🎾",
  Rugby: "🏉",
  Cyclisme: "🚴",
  "Athlétisme": "🏃",
  Natation: "🏊",
  Handball: "🤾",
  Volleyball: "🏐",
  "Sports Mécaniques": "🏎️",
  Combat: "🥊",
  Golf: "⛳",
  Hockey: "🏒",
  "Équitation": "🏇",
  "E-sport": "🎮",
  Ski: "🎿",
  "Botola Pro": "🏟️",
  "Lions de l'Atlas": "🦁",
  "Marocains à l'étranger": "🇲🇦",
  Autres: "📊",
};

// ─── Sport fallback images (Unsplash, free) ────────────────────
const SPORT_IMG = {
  Football: "https://images.unsplash.com/photo-1511886929837-354d827aae26?w=600&q=70",
  Basketball: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600&q=70",
  Tennis: "https://images.unsplash.com/photo-1594470117722-de4b9a02ebed?w=600&q=70",
  Rugby: "https://images.unsplash.com/photo-1544298621-35a989e4e54a?w=600&q=70",
  Cyclisme: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=600&q=70",
  "Athlétisme": "https://images.unsplash.com/photo-1567520430671-a8c17c40cfc3?w=600&q=70",
  Natation: "https://images.unsplash.com/photo-1519315901367-f34ff9154487?w=600&q=70",
  Handball: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&q=70",
  Volleyball: "https://images.unsplash.com/photo-1592656094267-764a45159577?w=600&q=70",
  "Sports Mécaniques": "https://images.unsplash.com/photo-1541447271487-09612b3f49f7?w=600&q=70",
  Combat: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=600&q=70",
  Golf: "https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?w=600&q=70",
  Hockey: "https://images.unsplash.com/photo-1580748141549-71748ddf0bdc?w=600&q=70",
  "Équitation": "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=600&q=70",
  "E-sport": "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=70",
  Ski: "https://images.unsplash.com/photo-1551698618-1fed5d97550e?w=600&q=70",
  "Botola Pro": "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&q=70",
  "Lions de l'Atlas": "https://images.unsplash.com/photo-1624891113063-e387bc00045e?w=600&q=70",
  "Marocains à l'étranger": "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&q=70",
};

// ─── Helpers ───────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

// ─── Helpers ───────────────────────────────────────────────────
const getSportEmoji = (sportName) => {
  if (!sportName) return "🏆";
  const normalized = sportName.toLowerCase().trim();
  const entry = Object.entries(SPORT_EMOJI).find(([k]) => k.toLowerCase().trim() === normalized);
  return entry ? entry[1] : "🏆";
};



// ─── Press Article Card ────────────────────────────────────────
function PressCard({ article }) {
  const [imgError, setImgError] = useState(false);
  const sport = article.sport && article.sport !== "" ? article.sport : "General";
  const dateStr = formatDate(article.published_date);
  const sourceUrl = article.url || "#";
  const sourceName = article.source || "Source inconnue";

  // Image: try article's own image_url first, then sport fallback
  const imgSrc =
    !imgError && article.image_url
      ? article.image_url
      : SPORT_IMG[sport] || SPORT_IMG.General;

  return (
    <article className="bg-card rounded-2xl border border-border overflow-hidden shadow-card hover:shadow-elevated transition-all duration-300 animate-fade-in group flex flex-col">
      {/* ── Image zone ── */}
      <div className="relative w-full aspect-[16/9] overflow-hidden bg-muted">
        <img
          src={imgSrc}
          alt={article.title || sport}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => setImgError(true)}
        />
        {/* dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Sport badge — top-left */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-sm bg-black/50 text-white">
          {SPORT_EMOJI[sport] || "🏆"} {sport}
        </span>
      </div>

      {/* ── Content ── */}
      <div className="p-4 flex flex-col flex-1 gap-3">
        {/* Title */}
        <h3 className="text-sm font-heading font-bold leading-snug line-clamp-3 group-hover:text-accent transition-colors">
          {article.title}
        </h3>

        {/* Summary */}
        <p className="text-xs text-foreground/70 leading-relaxed line-clamp-4 flex-1">
          {article.summary || "—"}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <div className="flex flex-col gap-0.5">
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-accent hover:underline flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" />
              {sourceName}
            </a>
            {dateStr && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {dateStr}
              </span>
            )}
          </div>
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-muted-foreground hover:text-accent transition-colors px-2 py-1 rounded-lg hover:bg-accent/5"
          >
            {labels.read_more} →
          </a>
        </div>
      </div>
    </article>
  );
}

// ─── Sport Group Header ────────────────────────────────────────
function SportGroupHeader({ sport, count }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="text-3xl">{getSportEmoji(sport)}</span>
      <div>
        <h2 className="text-lg font-heading font-bold">{sport}</h2>
        <p className="text-xs text-muted-foreground">
          {count} article{count > 1 ? "s" : ""}
        </p>
      </div>
      <div className="flex-1 h-px bg-border ml-4" />
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────
export default function RevuePage() {
  const queryClient = useQueryClient();
  const [sportFilter, setSportFilter] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  const { data: review, isLoading, error } = useQuery({
    queryKey: ["review-latest", sportFilter],
    queryFn: () => fetchLatestReview(sportFilter === "" ? null : sportFilter),
    retry: 1,
    staleTime: 60000,
  });

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, [dropdownOpen]);

  const genMutation = useMutation({
    mutationFn: () => generateReview(sportFilter === "" ? null : sportFilter),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["review-latest", sportFilter] }),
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

  const cleanText = (text) => {
    if (!text) return labels.no_content || "Contenu non disponible";
    // Remove AI tokens and technical artifacts
    let clean = text.replace(/<[^>]*>/g, '').replace(/extra_id_\d+/g, '').trim();
    // Remove word repetitions
    const words = clean.split(' ');
    const deduped = words.filter((word, i) => i === 0 || word.toLowerCase() !== words[i-1].toLowerCase());
    return deduped.join(' ');
  };

  const metadata = review?.metadata || {};
  const allArticles = (review?.articles || []).map(art => ({
    ...art,
    summary: cleanText(art.summary)
  }));

  // Group by sport — normalize empty/missing/General sport to "Autres"
  const groupedBySport = allArticles.reduce((acc, art) => {
    let sport = art.sport && art.sport.trim() !== "" ? art.sport : "Autres";
    if (sport === "General") sport = "Autres";
    
    if (!acc[sport]) acc[sport] = [];
    acc[sport].push(art);
    return acc;
  }, {});

  // Sort: by count descending, Autres always last
  const sportGroups = Object.entries(groupedBySport).sort(([nameA, artsA], [nameB, artsB]) => {
    if (nameA === "Autres") return 1;
    if (nameB === "Autres") return -1;
    return artsB.length - artsA.length;
  });

  const fullSportsList = [
    "Football", "Basketball", "Tennis", "Rugby", "Cyclisme", "Athlétisme", 
    "Natation", "Handball", "Volleyball", "Sports Mécaniques", "Combat", 
    "Golf", "Hockey", "Équitation", "E-sport", "Ski",
    "Botola Pro", "Lions de l'Atlas", "Marocains à l'étranger"
  ];

  const allSports = fullSportsList;

  const filteredGroups = sportFilter
    ? sportGroups.filter(([sport]) => sport.toLowerCase().trim() === sportFilter.toLowerCase().trim())
    : sportGroups;

  // ── Empty / Error state ──────────────────────────────────────
  if (error && !review) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <Zap className="w-12 h-12 text-accent" />
          <h2 className="text-xl font-heading font-bold">{labels.no_review}</h2>
          <p className="text-sm text-muted-foreground max-w-md text-center">
            {labels.no_review_desc}
          </p>
          <button
            onClick={() => genMutation.mutate()}
            disabled={genMutation.isPending}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent/90 transition disabled:opacity-50"
          >
            {genMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {labels.generating}
              </>
            ) : (
              <>
                <RefreshCcw className="w-4 h-4" />
                {labels.generate}
              </>
            )}
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="w-full space-y-6">
        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-heading font-bold mb-1">
              {labels.title}
            </h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 flex-wrap">
              <Calendar className="w-3.5 h-3.5" />
              {review?.date
                ? formatDate(review.date)
                : formatDate(new Date().toISOString())}
              {metadata.total_articles > 0 && (
                <span className="ml-1">
                  · {metadata.total_articles} {labels.articles}
                </span>
              )}
              {metadata.sources_count > 0 && (
                <span className="inline-flex items-center gap-1">
                  · <Globe className="w-3 h-3" /> {metadata.sources_count}{" "}
                  {labels.sources}
                </span>
              )}
            </p>
          </div>

          <div className="flex gap-2 flex-wrap items-center">

            {/* PDF Export */}
            <button
              onClick={handleExportPDF}
              disabled={pdfLoading || !review}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition disabled:opacity-50"
            >
              {pdfLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {labels.pdf}
            </button>

            {/* Regenerate */}
            <button
              onClick={() => genMutation.mutate()}
              disabled={genMutation.isPending || isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent/90 transition disabled:opacity-50"
            >
              {genMutation.isPending || isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCcw className="w-4 h-4" />
              )}
              {genMutation.isPending ? labels.generating : labels.regenerate}
            </button>
          </div>
        </div>

        {/* ── Sport Filter Dropdown (Match Screenshot) ── */}
        <div ref={dropdownRef} className="relative inline-block w-full max-w-[280px]">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDropdownOpen(!dropdownOpen);
            }}
            className="flex items-center justify-between w-full px-5 py-3 rounded-xl bg-[#0f172a] border-2 border-[#f97316]/30 text-white font-bold text-sm hover:border-[#f97316]/60 transition-all shadow-lg"
          >
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#f97316]" />
              <span className="flex items-center gap-2">
                {sportFilter && <span>{getSportEmoji(sportFilter)}</span>}
                {sportFilter || labels.all_sports}
              </span>
            </div>
            {dropdownOpen ? (
              <ChevronUp className="w-4 h-4 text-white/60" />
            ) : (
              <ChevronDown className="w-4 h-4 text-white/60" />
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute z-50 mt-2 w-full bg-[#1e293b] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                <button
                  onClick={() => {
                    setSportFilter("");
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-5 py-3 text-sm font-medium transition-colors border-b border-white/5 ${
                    sportFilter === "" ? "bg-[#3b82f6] text-white" : "text-white/80 hover:bg-white/5"
                  }`}
                >
                  {labels.all_sports}
                </button>
                {allSports.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSportFilter(s);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-5 py-3 text-sm font-medium transition-colors border-b border-white/5 flex items-center gap-2 ${
                      sportFilter === s ? "bg-[#3b82f6] text-white" : "text-white/80 hover:bg-white/5"
                    }`}
                  >
                    <span>{getSportEmoji(s)}</span>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Loading ── */}
        {isLoading && (
          <div className="flex items-center justify-center py-20 gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-accent" />
            <span className="text-sm text-muted-foreground">
              {labels.loading}
            </span>
          </div>
        )}

        {/* ── Content ── */}
        {!isLoading && review && (
          <>
            {filteredGroups.length > 0 ? (
              <div className="space-y-10">
                {filteredGroups.map(([sport, articles]) => (
                  <section key={sport}>
                    <SportGroupHeader sport={sport} count={articles.length} />
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {articles.slice(0, 9).map((article, i) => (
                        <PressCard
                          key={article.id || i}
                          article={article}
                          labels={labels}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground text-sm">
                <Newspaper className="w-10 h-10 mx-auto mb-3 opacity-30" />
                Aucun article disponible. Cliquez sur Régénérer.
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
