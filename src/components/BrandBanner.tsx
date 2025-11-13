import { motion } from "framer-motion";
import bannerImage from "@/assets/migso-banner.png";

export const BrandBanner = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="w-full py-8 px-4"
    >
      <div className="max-w-4xl mx-auto">
        <img
          src={bannerImage}
          alt="Be part of a great team - MI-GSO PCUBED certifications"
          className="w-full h-auto object-contain"
        />
      </div>
    </motion.div>
  );
};
