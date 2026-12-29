import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import BgHero from "@/components/outlet/bg-hero";

export const metadata: Metadata = {
  title: "Sitemap",
  description:
    "Browse all pages, services, and resources available on Ephorsys Pvt. Ltd.",
};

interface SitemapItem {
  title: string;
  href: string;
  description: string;
  external?: boolean;
}

const SITEMAP_SECTIONS: Array<{ category: string; items: SitemapItem[] }> = [
  {
    category: "Company & Overview",
    items: [
      {
        title: "Home",
        href: "/",
        description:
          "Welcome to Ephorsys — digital products, web applications, and AI-powered solutions.",
      },
      {
        title: "About Us",
        href: "/about",
        description: "Learn about our story, mission, and engineering values.",
      },
      {
        title: "Team",
        href: "/team",
        description: "Meet the people building and scaling solutions at Ephorsys.",
      },
      {
        title: "Portfolio",
        href: "/portfolio",
        description: "Explore our completed client projects and case studies.",
      },
      {
        title: "Blog",
        href: "/blog",
        description: "Read our latest insights on software, AI, and digital growth.",
      },
      {
        title: "Careers",
        href: "/career",
        description: "View open roles and join our growing team.",
      },
      {
        title: "Courses",
        href: "https://www.ephorx.com/",
        description: "Explore training programs and courses on Ephorx.",
        external: true,
      },
    ],
  },
  {
    category: "Services",
    items: [
      {
        title: "Web Development",
        href: "/services/web-development",
        description: "Modern, scalable websites and full-stack web applications.",
      },
      {
        title: "App Development",
        href: "/services/app-development",
        description: "iOS and Android mobile apps built for performance and scale.",
      },
      {
        title: "Software Development",
        href: "/services/software-development",
        description: "Custom enterprise software tailored to your workflows.",
      },
      {
        title: "AI Development",
        href: "/services/ai-development",
        description: "Intelligent AI integrations, automation, and LLM applications.",
      },
      {
        title: "Product Design",
        href: "/services/product-design",
        description: "Intuitive UI/UX design crafted for user engagement.",
      },
      {
        title: "Digital Marketing",
        href: "/services/digital-marketing",
        description: "Data-driven campaigns to grow your brand and reach.",
      },
      {
        title: "SEO",
        href: "/services/seo",
        description: "Search engine optimization to boost organic visibility.",
      },
    ],
  },
  {
    category: "Connect & Legal",
    items: [
      {
        title: "Contact Us",
        href: "/contact",
        description: "Get in touch with our team for inquiries and support.",
      },
      {
        title: "Book Free Consultancy",
        href: "/consultancy",
        description: "Schedule a free consultation to discuss your project.",
      },
      {
        title: "Privacy Policy",
        href: "/privacy-policy",
        description: "How we collect, use, and protect your personal data.",
      },
      {
        title: "Terms & Conditions",
        href: "/terms-of-service",
        description: "Terms governing the use of Ephorsys websites and services.",
      },
    ],
  },
];

export default function SitemapPage() {
  return (
    <div className="bg-brand-white min-h-screen">
      <BgHero
        tag="Navigation"
        heading={
          <>
            Site <span style={{ color: "#74c316" }}>Map</span>
          </>
        }
        description="A complete directory of all pages, services, and resources at Ephorsys."
        imageSrc="https://res.cloudinary.com/devrmpo2p/image/upload/v1774352404/pexels-helenalopes-3688761_k5kyk7.jpg"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20 space-y-12">
        {SITEMAP_SECTIONS.map((section) => (
          <section key={section.category}>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-5 flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#74c316] shrink-0" />
              {section.category}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {section.items.map((item) => {
                const cardClass =
                  "group flex flex-col justify-between p-5 rounded-2xl border border-gray-200 bg-white hover:border-[#74c316] hover:shadow-md transition-all duration-200";

                const content = (
                  <>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="text-base font-bold text-gray-900 group-hover:text-[#4a8c00] transition-colors">
                          {item.title}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-[#74c316] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <span className="mt-4 text-xs font-medium text-[#4a8c00] truncate">
                      {item.href}
                    </span>
                  </>
                );

                return item.external ? (
                  <a
                    key={item.title}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cardClass}
                  >
                    {content}
                  </a>
                ) : (
                  <Link key={item.title} href={item.href} className={cardClass}>
                    {content}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
