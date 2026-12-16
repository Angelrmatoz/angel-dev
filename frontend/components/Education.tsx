import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";

export const Education = () => {
  const t = useTranslations("Experience");

  return (
    <section id="education" className="relative w-full mb-10 scroll-mt-20">
      <div className="container mx-auto px-6 lg:px-20">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
          {t("education_title")}
        </h2>
        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <h3 className="text-xl md:text-2xl font-bold text-white">
              {t("education_role")}
            </h3>
            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30 transition-colors">
              {t("education_date")}
            </Badge>
          </div>
          <p className="text-gray-300 text-sm md:text-base">
            {t("education_desc")}
          </p>
        </div>
      </div>
    </section>
  );
};
