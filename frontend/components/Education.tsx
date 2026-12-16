import { useTranslations } from "next-intl";

export const Education = () => {
  const t = useTranslations("Experience");

  return (
    <section id="education" className="scroll-mt-20 border-b border-white/12" aria-labelledby="titulo-educacion">
      <div className="mx-auto w-full max-w-[1160px] px-5 py-16 md:px-8 md:py-24">
        <p className="mb-3.5 font-mono text-xs tracking-[0.14em] text-[#8a8a8a] uppercase">
          <span className="text-[#ededed]">02</span> — {t("education_eyebrow")}
        </p>
        <h2
          id="titulo-educacion"
          className="mb-3.5 text-[clamp(32px,4.2vw,46px)] leading-[1.12] font-semibold tracking-[-0.03em] text-[#ededed]"
        >
          {t("education_title")}
        </h2>
        <p className="mb-[52px] max-w-[620px] text-[16.5px] text-[#a3a3a3]">{t("education_lead")}</p>

        <div className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-4 rounded-[10px] border border-white/12 bg-[#0a0a0a] p-6 transition-colors hover:border-white/35 hover:bg-[#111111] md:p-8">
          <div>
            <h3 className="mb-1 text-[22px] font-semibold tracking-[-0.02em] text-[#ededed]">
              {t("education_role")}
            </h3>
            <p className="text-[15.5px] text-[#a3a3a3]">{t("education_desc")}</p>
          </div>
          <p className="font-mono text-[13px] text-[#8a8a8a] md:text-right">
            {t("education_date")}
            <span className="mt-1 block text-[#ededed]">{t("education_status")}</span>
          </p>
        </div>
      </div>
    </section>
  );
};
