import { MotionConfig } from "framer-motion";

import VideoReel from "../../components/VideoReel";
import Story from "../../components/Story";
import Navbar from "../../components/Navbar";
import Hero from "../../components/Hero";
import CategorySection from "../../components/CategorySection";
import ProductSection from "../../components/ProductSection";
import Footer from "../../components/Footer";

function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-ivory">
        <Navbar />
        <Hero />
        <CategorySection />
        <ProductSection />
        <VideoReel />
        <Story />
        <Footer />
      </div>
    </MotionConfig>
  );
}

export default Home;
