import HeroSlider from "@/components/home/HeroSlider";
import TrustBar from "@/components/home/TrustBar";
import ShopByCategory from "@/components/home/ShopByCategory";
import BestSellers from "@/components/home/BestSellers";
import NewArrivals from "@/components/home/NewArrivals";
import Consultation from "@/components/home/Consultation";
import ChristmasOffer from "@/components/home/ChristmasOffer";
import ChristmasPopup from "@/components/home/ChristmasPopup";
import Makeup from "@/components/home/Makeup";
import NailsAndTools from "@/components/home/NailsAndTools";
import Bodycare from "@/components/home/Bodycare";
import Brands from "@/components/home/Brands";
import PromoBanner from "@/components/home/PromoBanner";
import WhyShopWithUs from "@/components/home/WhyShopWithUs";
import BeautyEdit from "@/components/home/BeautyEdit";
import Reviews from "@/components/home/Reviews";
import { getPublishedProducts } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getPublishedProducts();
  const makeupProducts = products.filter((product) => product.category === "makeup").slice(0, 8);
  const beautyToolProducts = products.filter((product) => product.category === "beauty-tools").slice(0, 8);
  const bodycareProducts = products.filter((product) => product.category === "bodycare").slice(0, 8);

  return (
    <>
      <ChristmasPopup />
      <HeroSlider />
      <TrustBar />
      <ShopByCategory />
      <BestSellers />
      <PromoBanner />
      <NewArrivals />
      <ChristmasOffer />
      <Makeup products={makeupProducts} />
      <NailsAndTools products={beautyToolProducts} />
      <Bodycare products={bodycareProducts} />
      <Brands />
      <Consultation />
      <BeautyEdit />
      <WhyShopWithUs />
      <Reviews />
    </>
  );
}
