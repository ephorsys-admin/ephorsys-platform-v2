import Link from "next/link";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import Project from "@/models/Project";
import PortfolioGrid from "./PortfolioGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio | Ephorsys Pvt Ltd",
  description:
    "Explore our engineered solutions, live platforms, and software system case studies. Specialized in custom web applications, mobile apps, and LLM integrations.",
};

async function getProjects() {
  try {
    await connectDB();
    const rawProjects = await Project.find({ isPublished: true }).lean();
    const projects = rawProjects.sort((a: any, b: any) => {
      const orderA = a.order && a.order > 0 ? a.order : 999999;
      const orderB = b.order && b.order > 0 ? b.order : 999999;
      if (orderA !== orderB) return orderA - orderB;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return JSON.parse(JSON.stringify(projects));
  } catch (error) {
    console.error("Failed to load portfolio projects:", error);
    return [];
  }
}

export default async function PortfolioPage() {
  const projects = await getProjects();

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-[#62a611] selection:text-white select-none">
      {/* ── Hero / Header ── */}
      <section className="pt-8 pb-6 text-center px-4 border-b border-slate-100">
        <p
          className="text-[9px] font-extrabold uppercase tracking-[0.25em] text-[#62a611] mb-3"
          style={{ fontFamily: "'Poppins', sans-serif" }}
        >
          Portfolio
        </p>

        <h1
          className="text-xl sm:text-2xl md:text-3xl lg:text-[2.8rem] font-black tracking-tight text-slate-900 leading-tight mb-3"
          style={{ fontFamily: "'Poppins', sans-serif" }}
        >
          Our Work <span className="text-[#62a611]">Speaks for Us</span>
        </h1>

        <p className="text-xs sm:text-sm md:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
          Take a look at what we’ve built —{" "}
          <span className="text-[#62a611] font-semibold italic">
            explore the features, process and technology behind every project.
          </span>
        </p>
      </section>

      {/* ── Filter Buttons + Card Grid ── */}
      <PortfolioGrid projects={projects} />

      {/* ── CTA Footer ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="bg-[#62a611] rounded-3xl px-6 py-9 sm:px-14 sm:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div>
            <p
              className="text-white/70 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.2em] mb-2"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              Start a Project
            </p>
            <h2
              className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white leading-tight mb-5"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              Ready to Build?
            </h2>
            <Link
              href="/consultancy"
              className="inline-block bg-white text-[#62a611] font-black text-[10px] sm:text-xs uppercase tracking-wider px-5 py-3.5 sm:px-7 sm:py-3.5 rounded-xl hover:bg-white/90 active:scale-[0.98] transition-all duration-200"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              Schedule a Free Consultation →
            </Link>
          </div>
          <div className="flex flex-col gap-2 text-[9px] sm:text-xs text-white/70 md:text-right font-mono">
            <div>
              <span className="font-bold text-white">[ SYSTEM ]</span> ONLINE
            </div>
            <div>
              <span className="font-bold text-white">[ EST ]</span> 2025
            </div>
            <div>
              <span className="font-bold text-white">[ RIGHTS ]</span> © 2026 EPHORSYS PRIVATE LIMITED
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
