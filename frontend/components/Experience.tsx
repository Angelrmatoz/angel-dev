"use client";

import { useTranslations } from "next-intl";

export const Experience = () => {
  const t = useTranslations("Experience");

  const jobs = [
    {
      company: t("solvex_company"),
      companyNote: t("solvex_for"),
      date: t("solvex_date"),
      current: true,
      points: [t("solvex_point_1"), t("solvex_point_2"), t("solvex_point_3")],
      chips: [
        "java21 · spring-boot",
        "angular · typescript",
        "docker · openshift",
        "c# · asp.net-core",
      ],
      chipLabel: `${t("solvex_company")}`,
    },
    {
      company: t("property_role"),
      companyNote: "",
      date: t("property_date"),
      current: false,
      points: [t("property_point_1"), t("property_point_2"), t("property_point_3")],
      chips: [
        "react · typescript",
        "node · express",
        "mongodb",
        "docker · oracle-cloud",
      ],
      chipLabel: `${t("property_role")}`,
    },
    {
      company: t("dga_company"),
      companyNote: "",
      date: t("dga_date"),
      current: false,
      points: [t("dga_point_1"), t("dga_point_2")],
      chips: ["react-19", "vue3 · pinia", "asp.net-core", "jwt"],
      chipLabel: `${t("dga_company")}`,
    },
  ];

  return (
    <section id="experience" className="scroll-mt-20 border-b border-white/12" aria-labelledby="titulo-experiencia">
      <div className="mx-auto w-full max-w-[1160px] px-5 py-16 md:px-8 md:py-24">
        <p className="mb-3.5 font-mono text-xs tracking-[0.14em] text-[#8a8a8a] uppercase">
          <span className="text-[#ededed]">01</span> — {t("eyebrow")}
        </p>
        <h2
          id="titulo-experiencia"
          className="mb-3.5 text-[clamp(32px,4.2vw,46px)] leading-[1.12] font-semibold tracking-[-0.03em] text-[#ededed]"
        >
          {t("title")}
        </h2>
        <p className="mb-[52px] max-w-[620px] text-[16.5px] text-[#a3a3a3]">{t("lead")}</p>

        {jobs.map((job) => (
          <article key={job.company} className="border-t border-white/12 py-[34px] last:border-b">
            <div className="mb-[18px] flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
              <h3 className="text-[23px] leading-snug font-semibold tracking-[-0.02em] text-[#ededed]">
                {job.company}{" "}
                {job.companyNote && (
                  <span className="text-[15px] font-medium tracking-normal text-[#8a8a8a]">
                    {job.companyNote}
                  </span>
                )}
              </h3>
              <p
                className={`font-mono text-[13px] whitespace-nowrap text-[#8a8a8a] ${
                  job.current ? "text-[#ededed]" : ""
                }`}
              >
                {job.date}
              </p>
            </div>
            <ul className="mb-5 max-w-[780px] list-none">
              {job.points.map((point) => (
                <li
                  key={point}
                  className="relative mb-2 pl-[30px] text-[#a3a3a3] before:absolute before:top-0 before:left-1 before:font-mono before:text-[13px] before:text-[#8a8a8a] before:content-['—']"
                >
                  {point}
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap gap-2" aria-label={job.chipLabel}>
              {job.chips.map((chip) => (
                <li
                  key={chip}
                  className="rounded-md border border-white/12 bg-[#0a0a0a] px-3 py-1.5 font-mono text-[12.5px] text-[#a3a3a3]"
                >
                  {chip}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
};
