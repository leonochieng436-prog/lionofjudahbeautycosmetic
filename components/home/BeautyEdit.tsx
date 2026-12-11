import Link from "next/link";
<<<<<<< HEAD
import Image from "next/image";
import SectionHeading from "@/components/ui/SectionHeading";
=======
import SectionHeading from "@/components/ui/SectionHeading";
import PlaceholderImage from "@/components/ui/PlaceholderImage";
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86

const EDITS = [
  {
    title: "Skincare Routines",
    text: "Build a routine that works for you — from first cleanse to final serum.",
    href: "/shop?category=skincare",
<<<<<<< HEAD
    image: "/images/skincare1.jpg",
    label: "Your routine, your way",
=======
    tint: ["#071A2F", "#1683FF"] as [string, string],
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  },
  {
    title: "Bodycare Essentials",
    text: "Feel confident in your skin, from your morning shower to your night routine.",
    href: "/shop?category=bodycare",
<<<<<<< HEAD
    image: "/images/bodycare1.jpg",
    label: "A little everyday care",
=======
    tint: ["#050505", "#DCEEFF"] as [string, string],
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  },
  {
    title: "Wellness & Self-Care",
    text: "Beauty starts from within — teas, gummies and rituals for the everyday.",
    href: "/shop?category=wellness",
<<<<<<< HEAD
    image: "/images/wellness1.jpg",
    label: "Make time for you",
=======
    tint: ["#071A2F", "#050505"] as [string, string],
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  },
];

export default function BeautyEdit() {
  return (
    <section className="section-pad">
      <div className="container-edge">
<<<<<<< HEAD
        <SectionHeading
          eyebrow="A little inspiration"
          title="The Beauty Edit"
          description="Thoughtful picks and simple rituals to help you find what feels good."
        />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
          {EDITS.map((edit) => (
            <Link key={edit.title} href={edit.href} className="group flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden bg-brand-light">
                <Image
                  src={edit.image}
                  alt={edit.label}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 30vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 left-3 bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-dark sm:bottom-4 sm:left-4">
                  {edit.label}
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl text-ink">{edit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{edit.text}</p>
              <span className="mt-3 text-sm font-semibold text-brand-blue">
                Explore the edit <span aria-hidden="true">→</span>
=======
        <SectionHeading eyebrow="Journal" title="The Beauty Edit" />
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {EDITS.map((edit) => (
            <Link key={edit.title} href={edit.href} className="group flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden">
                <PlaceholderImage
                  tint={edit.tint}
                  label={edit.title}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-5 font-display text-xl text-ink">{edit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{edit.text}</p>
              <span className="mt-3 text-sm font-semibold text-brand-blue">
                EXPLORE THE BEAUTY EDIT →
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
