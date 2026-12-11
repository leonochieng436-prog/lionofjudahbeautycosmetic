import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_LIST } from "@/lib/utils";
import SectionHeading from "@/components/ui/SectionHeading";

const CATEGORY_IMAGES: Record<string, string> = {
  skincare: "/images/skincare1.jpg",
  bodycare: "/images/bodycare1.jpg",
  haircare: "/images/haircare1.jpg",
  wellness: "/images/wellness1.jpg",
  makeup: "/images/makeup1.jpg",
<<<<<<< HEAD
  fragrance: "/images/hero1.jpeg",
  "beauty-tools": "/images/nails/drill.jpg",
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  skincare: "Build your everyday ritual",
  bodycare: "Care from head to toe",
  haircare: "Good hair days start here",
  wellness: "Feel good from within",
  makeup: "Colour that feels like you",
  fragrance: "Find your signature scent",
  "beauty-tools": "Complete your beauty kit",
  deals: "Discover special finds",
=======
  fragrance: "/images/hero2.jpeg",
  beautytools: "/images/hero1.jpeg",
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
};

export default function ShopByCategory() {
  return (
    <section className="section-pad">
      <div className="container-edge">
        <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
          <SectionHeading eyebrow="Discover" title="Shop by Category" />
          <Link href="/shop" className="text-sm font-semibold text-brand-blue hover:underline">
<<<<<<< HEAD
            Explore all beauty →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
=======
            View All Categories →
          </Link>
        </div>

        <div className="scrollbar-none mt-5 flex snap-x gap-1 overflow-x-auto pb-4 sm:gap-5">
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
          {CATEGORY_LIST.map((cat) => (
            <Link
              key={cat}
              href={`/shop?category=${cat}`}
<<<<<<< HEAD
              className="group relative flex aspect-[4/5] min-h-0 items-end overflow-hidden bg-cover bg-center sm:aspect-[4/3]"
              style={{ backgroundImage: `url("${CATEGORY_IMAGES[cat]}")` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent transition-colors group-hover:from-brand-dark/90" />
              <div className="relative z-10 w-full p-3 sm:p-5">
                <span className="mb-1 block text-[10px] font-semibold tracking-[0.2em] text-white/70 sm:text-xs">
                  {String(CATEGORY_LIST.indexOf(cat) + 1).padStart(2, "0")}
                </span>
                <span className="block font-display text-base font-semibold text-white sm:text-xl">
                  {CATEGORY_LABELS[cat]}
                </span>
                <span className="mt-1 block text-[11px] leading-relaxed text-white/75 sm:text-sm">
                  {CATEGORY_DESCRIPTIONS[cat]}
                </span>
                <span aria-hidden="true" className="mt-3 inline-block text-sm font-semibold text-white transition-transform group-hover:translate-x-1">
                  Explore <span className="text-brand-blue">→</span>
                </span>
=======
              className="group relative flex h-48 w-36 shrink-0 snap-start items-end overflow-hidden border border-line/15 bg-cover bg-center sm:h-56 sm:w-50 lg:h-64 lg:w-0 lg:flex-1"
              style={{ backgroundImage: `url("${CATEGORY_IMAGES[cat]}")` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent transition-colors group-hover:from-black/80" />
              <div className="relative z-10 flex w-full items-center justify-between p-4">
                <span className="font-display text-base font-semibold text-white sm:text-lg">
                  {CATEGORY_LABELS[cat]}
                </span>
                
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
              </div>
            </Link>
          ))}
          <Link
            href="/shop?category=deals"
<<<<<<< HEAD
            className="group relative flex aspect-[4/5] min-h-0 items-end overflow-hidden bg-cover bg-center sm:aspect-[4/3]"
            style={{ backgroundImage: 'url("/images/hero2.jpeg")' }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent transition-colors group-hover:from-brand-dark/90" />
            <div className="relative z-10 w-full p-3 sm:p-5">
              <span className="mb-1 block text-[10px] font-semibold tracking-[0.2em] text-white/70 sm:text-xs">08</span>
              <span className="block font-display text-base font-semibold text-white sm:text-xl">Deals &amp; Offers</span>
              <span className="mt-1 block text-[11px] leading-relaxed text-white/75 sm:text-sm">
                {CATEGORY_DESCRIPTIONS.deals}
              </span>
              <span aria-hidden="true" className="mt-3 inline-block text-sm font-semibold text-white transition-transform group-hover:translate-x-1">
                Explore <span className="text-brand-blue">→</span>
              </span>
=======
            className="group relative flex h-48 w-36 shrink-0 snap-start items-end overflow-hidden border border-line/15 bg-cover bg-center sm:h-56 sm:w-40 lg:h-64 lg:w-0 lg:flex-1"
            style={{ backgroundImage: 'url("/images/hero2.jpeg")' }}
          >
            <div className="relative z-10 flex w-full items-center justify-between p-4">
              <span className="font-display text-base font-semibold text-white sm:text-lg">Deals &amp; Offers</span>
              
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
