"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Globe, Megaphone } from "lucide-react";

type PortfolioTab = "website_app" | "digital_marketing";

function getCategoryBadgeLabel(cat: string) {
  switch (cat) {
    case "web_dev":
      return "Web Application";
    case "app_dev":
      return "Mobile App Dev";
    case "seo":
      return "SEO Optimization";
    case "marketing":
      return "Digital Marketing";
    case "branding":
      return "Branding Project";
    default:
      return cat;
  }
}

function formatDateRange(startStr?: string, endStr?: string) {
  if (!startStr) return "";
  const options: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" };
  try {
    const start = new Date(startStr).toLocaleDateString("en-US", options);
    const end = endStr ? new Date(endStr).toLocaleDateString("en-US", options) : "Present";
    return `${start} - ${end}`;
  } catch {
    return "";
  }
}

export default function PortfolioGrid({ projects }: { projects: any[] }) {
  const [activeTab, setActiveTab] = useState<PortfolioTab>("website_app");

  const filteredProjects = projects.filter((project) => {
    const type: PortfolioTab = project.portfolioType ?? "website_app";
    return type === activeTab;
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14">
      {/* ── Two Centered Filter Buttons ── */}
      <div className="flex justify-center mb-10">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("website_app")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer ${
              activeTab === "website_app"
                ? "bg-[#62a611] text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Website / App</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("digital_marketing")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer ${
              activeTab === "digital_marketing"
                ? "bg-[#62a611] text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>Digital Marketing</span>
          </button>
        </div>
      </div>

      {/* ── Card Grid ── */}
      {filteredProjects.length === 0 ? (
        <div className="py-20 text-center text-xs tracking-widest text-slate-400 font-mono">
          {activeTab === "digital_marketing"
            ? "No Digital Marketing projects published yet."
            : "No Website / App projects published yet."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredProjects.map((project: any) => (
            <article
              key={project._id}
              className="bg-white border border-[#62A611]/35 rounded-[2rem] overflow-hidden flex flex-col group shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(98,166,17,0.15)] hover:-translate-y-0.5 transition-all duration-300"
            >
              {/* Thumbnail Image Section */}
              <div className="relative w-full aspect-[16/8] overflow-hidden bg-slate-50 border-b border-[#62A611]/15">
                <img
                  src={project.thumbnailImage}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-[1.02]"
                />

                {/* Category Pill Overlay */}
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-slate-200/60 text-[#3e5c76] px-4 py-1 text-xs font-bold rounded-full shadow-sm">
                  {getCategoryBadgeLabel(project.category)}
                </div>
              </div>

              {/* Body Content Area */}
              <div className="flex flex-col flex-1 p-5 sm:p-6">
                {project.clientIndustry && (
                  <span className="text-[9px] sm:text-[10px] md:text-xs font-bold uppercase tracking-wider text-[#8da9c4] mb-2 block">
                    {project.clientIndustry}
                  </span>
                )}

                <h2
                  className="text-base sm:text-lg lg:text-[1.2rem] font-black text-slate-900 group-hover:text-[#62a611] transition-colors duration-300 leading-snug mb-2.5 tracking-tight"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  {project.title}
                </h2>

                <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed line-clamp-3 mb-4.5 flex-1 font-medium">
                  {project.tagline}
                </p>

                {project.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-5">
                    {project.technologies.map((tech: string, idx: number) => (
                      <span
                        key={idx}
                        className="bg-black/10 border border-slate-200/70 text-slate-500 text-[9px] sm:text-[10px] font-semibold px-2.5 py-0.5 rounded-full tracking-wide"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {project.startDate && (
                  <div className="text-[9px] sm:text-[10px] font-semibold text-slate-400 mb-4 uppercase tracking-wider">
                    Timeline:{" "}
                    <span className="text-slate-600 font-bold ml-1">
                      {formatDateRange(project.startDate, project.endDate)}
                    </span>
                  </div>
                )}

                {/* Actions Bar (Footer) */}
                <div className="flex items-center justify-between font-sans mt-auto">
                  <Link
                    href={`/portfolio/${project.slug}`}
                    className="text-xs sm:text-sm font-bold text-[#62a611] hover:text-[#50880e] flex items-center gap-1 transition-colors"
                  >
                    View Details →
                  </Link>
                  {(() => {
                    if (project.category === "marketing" && project.socialLinks) {
                      const platform = project.socialLinks.primary || "instagram";
                      const url = project.socialLinks[platform];
                      if (url) {
                        return (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-700 flex items-center gap-1 transition-colors"
                          >
                            Live
                          </a>
                        );
                      }
                    }
                    if (project.liveUrl) {
                      return (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#72AF29] hover:text-[#62A611] flex items-center gap-1 transition-colors"
                        >
                          Live
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
