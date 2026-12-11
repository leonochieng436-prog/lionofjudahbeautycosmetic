import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { FiDroplet, FiEye, FiHeart, FiInfo, FiShoppingBag } from "react-icons/fi";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const CONSULTATION_MESSAGE =
  "Hello Lion of Judah Beauty Shop, I would like assistance choosing the right beauty and cosmetic products. Kindly guide me.";

const SERVICES = [
  {
    title: "Skincare Guidance",
    description: "Choose skincare products based on your preferences and skin concerns.",
    icon: FiDroplet,
  },
  {
    title: "Product Recommendations",
    description: "Find suitable beauty and cosmetic products for what you have in mind.",
    icon: FiShoppingBag,
  },
  {
    title: "Makeup Assistance",
    description: "Get guidance choosing makeup products, shades, and beauty essentials.",
    icon: FiEye,
  },
  {
    title: "Beauty Essentials",
    description: "Find personal-care and everyday beauty products for your routine.",
    icon: FiHeart,
  },
  {
    title: "Product Information",
    description: "Ask about features, ingredients, usage instructions, and availability.",
    icon: FiInfo,
  },
];

export default function Consultation() {
  const whatsappUrl = buildWhatsAppUrl(CONSULTATION_MESSAGE);

  return (
    <section aria-labelledby="consultation-title" className="section-pad">
      <div className="container-edge">
        <div className="grid overflow-hidden rounded-2xl border border-line/15 bg-white md:grid-cols-[0.85fr_1.15fr]">
          <div className="relative min-h-[18rem] sm:min-h-[24rem] md:min-h-full">
            <Image
              src="/images/skincare1.jpg"
              alt="A customer using skincare products as part of her beauty routine"
              fill
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-9 sm:px-9 sm:py-10 lg:px-12 lg:py-12">
            <p className="eyebrow mb-3">Personalized Beauty Assistance</p>
            <h2 id="consultation-title" className="max-w-2xl font-display text-3xl leading-tight text-ink sm:text-4xl">
              Your Beauty Journey Deserves the Right Guidance.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/70 sm:text-[15px]">
              Finding the right beauty and skincare products should be simple and enjoyable. At Lion of Judah
              Beauty &amp; Cosmetic Shop, we&apos;re here to help you make informed choices. Whether you&apos;re
              looking for skincare essentials, makeup recommendations, or products suited to your beauty
              preferences, our team is ready to assist.
            </p>
            <ul className="mt-6 grid gap-x-6 gap-y-4 md:grid-cols-1 lg:grid-cols-2">
              {SERVICES.map(({ title, description, icon: Icon }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink/65 sm:text-[13px]">{description}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn-primary">
                <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                Get Beauty Assistance
              </a>
              <Link href="/shop" className="text-sm font-semibold text-brand-blue hover:underline">
                Explore Our Products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
