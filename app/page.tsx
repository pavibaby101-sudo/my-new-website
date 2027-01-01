import { getProducts } from '@/lib/products';
import { PrismaHero } from '@/components/ui/prisma-hero';
import { HeroReveal } from '@/components/sections/HeroReveal';
import { Marquee } from '@/components/sections/Marquee';
import { ProductGrid } from '@/components/products/ProductGrid';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { Spotlight } from '@/components/sections/Spotlight';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { FAQ } from '@/components/sections/FAQ';
import { CTASection } from '@/components/sections/CTASection';

export const revalidate = 60;

export default async function HomePage() {
  const products = await getProducts();

  return (
    <>
      <PrismaHero />
      <HeroReveal />
      <Marquee />
      <ProductGrid products={products} />
      <TrustStrip />
      <Spotlight />
      <HowItWorks />
      <FAQ />
      <CTASection />
    </>
  );
}
