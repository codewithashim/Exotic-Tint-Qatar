import HomeBelowFold from './HomeBelowFold';
import HeroSection from './components/sections/HeroSection';

/** Home page composition — the hero ships in the main bundle, the rest is code-split. */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HomeBelowFold />
    </>
  );
}
