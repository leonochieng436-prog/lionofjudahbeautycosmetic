import Image from "next/image";
import Link from "next/link";

export default function ChristmasOffer() {
  return (
    <section aria-label="Christmas special offer" className="w-full">
      <Link
        href="/shop?category=deals"
        aria-label="Shop the Christmas special offers"
        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue"
      >
        <Image
          src="/images/Lion of Judah Christmas Special Offer.png"
          alt="Lion of Judah Christmas special offer: up to 50% off, Christmas deals, gifts, and fast delivery"
          width={2000}
          height={800}
          sizes="100vw"
          className="block h-auto w-full"
        />
      </Link>
    </section>
  );
}
