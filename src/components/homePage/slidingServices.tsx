"use client";

const services = [
  "UI/UX Design",
  "Product Design",
  "Web Development",
  "AI Development",
  "Branding",
  "Website Design",
  "Digital Marketing",
  "SEO Optimization",
  "Cloud Solutions",
  "Mobile Apps",
];

export default function SlidingService() {
  const items = [...services, ...services, ...services];

  return (
    <section
      aria-label="Our Services"
      className="relative w-full overflow-x-clip overflow-y-visible py-0 select-none"
    >
      {/* Back ribbon: Lime green, tilted down, scrolling left-to-right */}
      <div className="relative w-[112%] -ml-[6%] rotate-[2deg] bg-[#a3ed54] py-3 sm:py-3.5 shadow-sm">
        <div className="flex w-max items-center animate-marquee-reverse hover:[animation-play-state:paused]">
          {items.map((service, i) => (
            <div key={i} className="flex items-center shrink-0">
              <span className="px-5 sm:px-6 font-heading text-sm sm:text-base font-semibold text-[#021a0a] whitespace-nowrap">
                {service}
              </span>
              <span
                aria-hidden="true"
                className="text-[#021a0a]/70 font-bold text-sm sm:text-base select-none"
              >
                /
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Front ribbon: Dark green, tilted up & crossing over, scrolling right-to-left */}
      <div className="relative z-10 w-[112%] -ml-[6%] -mt-10 sm:-mt-11 -rotate-[2deg] bg-[#021a0a] py-3 sm:py-3.5 shadow-lg">
        <div className="flex w-max items-center animate-marquee hover:[animation-play-state:paused]">
          {items.map((service, i) => (
            <div key={i} className="flex items-center shrink-0">
              <span className="px-5 sm:px-6 font-heading text-sm sm:text-base font-semibold text-white whitespace-nowrap">
                {service}
              </span>
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#a3ed54] shrink-0"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
