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
  Bot,
  Newspaper
} from "lucide-react";
import apiClient from "@/lib/apiClient";
import { ArticleCard } from "@/components/ArticleCard";

const labels = {
  title: "Revue Quotidienne du Sport",
  articles: "articles",
  all_sports: "All Sports",
  regenerate: "Rafraîchir",
  pdf: "Export PDF",
  loading: "Récupération de la dernière revue...",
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

  const { data: sportsData } = useQuery({
    queryKey: ["sports-list"],
    queryFn: async () => {
      const resp = await apiClient.get("/sports");
      return resp.data.sports || [];
    },
  });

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
      await queryClient.invalidateQueries(["review-latest"]);
      await new Promise(resolve => setTimeout(resolve, 800));
    } catch (e) {
      console.error("Refresh error:", e);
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
    let sport = art.sport_category || art.sport || "Divers";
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
                <div className="absolute top-full right-0 mt-2 w-56 bg-[#1a1f2e] border border-white/10 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                  <button 
                    onClick={() => { setSportFilter(""); setDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2 text-[13px] text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
                  >
                    {labels.all_sports}
                  </button>
                  {(sportsData || []).map((s) => (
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
          </div>
        </div>

        <div className="h-px bg-white/5" />


        {isLoading ? (
          <div className="text-center py-20 text-gray-500 animate-pulse">{labels.loading}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allArticles.map((a, i) => (
              <ArticleCard key={a.id || i} article={a} hideTitle={true} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
