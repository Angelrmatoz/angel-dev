import Image from "next/image";
import { Download } from "lucide-react";
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandX,
} from "@tabler/icons-react";
import { Experience } from "@/components/Experience";
import { Education } from "@/components/Education";
import { Projects } from "@/components/Projects";
import { getTranslations } from "next-intl/server";

export default async function Home() {
  const t = await getTranslations("HomePage");

  const socials = [
    {
      href: "https://github.com/Angelrmatoz",
      label: t("social_github_aria"),
      Icon: IconBrandGithub,
    },
    {
      href: "https://www.linkedin.com/in/%C3%A1ngel-ricardo-matos-mart%C3%ADnez-1b135a268/",
      label: t("social_linkedin_aria"),
      Icon: IconBrandLinkedin,
    },
    {
      href: "https://www.instagram.com/angelr_matos",
      label: t("social_instagram_aria"),
      Icon: IconBrandInstagram,
    },
    {
      href: "https://x.com/angelrmatoz1",
      label: t("social_x_aria"),
      Icon: IconBrandX,
    },
  ];

  return (
    <div id="home">
      <section className="border-b border-white/12" aria-labelledby="nombre-principal">
        <div className="mx-auto grid w-full max-w-[1160px] items-start gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-20">
          <div>
            <p className="mb-7 inline-flex items-center gap-2.5 rounded-md border border-white/12 bg-[#0a0a0a] px-3.5 py-2 font-mono text-[12.5px] tracking-wide text-[#a3a3a3]">
              <span className="h-[7px] w-[7px] flex-none bg-[#ededed]" aria-hidden="true" />
              {t("badge")}
            </p>
            <h1
              id="nombre-principal"
              className="mb-5 text-[clamp(50px,6.6vw,82px)] leading-[1.02] font-semibold tracking-[-0.04em] text-[#ededed]"
            >
              {t("title")}
            </h1>
            <p className="mb-[30px] font-mono text-[16.5px] tracking-wide text-[#ededed]">
              {t("role")}
            </p>

            <ul className="mb-9 max-w-[560px] list-none border-t border-white/12">
              <li className="flex gap-4 border-b border-white/12 px-0.5 py-3.5 text-[15.5px] text-[#a3a3a3]">
                <span className="w-[78px] flex-none pt-1 font-mono text-[11.5px] tracking-[0.1em] text-[#8a8a8a] uppercase">
                  {t("fact_now_label")}
                </span>
                <span className="[&_strong]:font-semibold [&_strong]:text-[#ededed]">
                  {t.rich("fact_now", {
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}
                </span>
              </li>
              <li className="flex gap-4 border-b border-white/12 px-0.5 py-3.5 text-[15.5px] text-[#a3a3a3]">
                <span className="w-[78px] flex-none pt-1 font-mono text-[11.5px] tracking-[0.1em] text-[#8a8a8a] uppercase">
                  {t("fact_langs_label")}
                </span>
                <span className="[&_strong]:font-semibold [&_strong]:text-[#ededed]">
                  {t.rich("fact_langs", {
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}
                </span>
              </li>
            </ul>

            <div className="mb-[30px] flex flex-wrap gap-3">
              <a
                href={`/resume/${t("cv_filename")}`}
                download={t("cv_filename")}
                aria-label={t("cv_aria")}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-md border border-[#ededed] bg-[#ededed] px-5 py-3 text-[15px] font-semibold text-black transition-colors hover:border-white hover:bg-white"
              >
                <Download size={18} aria-hidden="true" />
                {t("cv_cta")}
              </a>
            </div>

            <div className="flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex h-[46px] w-[46px] items-center justify-center rounded-md border border-white/12 bg-[#0a0a0a] text-[#a3a3a3] transition-colors hover:border-white/35 hover:bg-[#111111] hover:text-[#ededed]"
                >
                  <Icon size={20} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div
            className="overflow-hidden rounded-xl border border-white/25 bg-[#0a0a0a]"
            aria-label="Terminal: resumen de Ángel Matos y retrato"
          >
            <div className="flex min-h-[46px] items-center justify-between gap-4 border-b border-white/12 bg-[#111111] px-4 py-3">
              <span className="font-mono text-[13px] text-[#a3a3a3]">~/angel-matos</span>
              <span className="flex items-center gap-2" aria-hidden="true">
                <span className="h-2.5 w-2.5 border border-white/25" />
                <span className="h-2.5 w-2.5 border border-white/25" />
                <span className="h-2.5 w-2.5 border border-white/25 bg-white/25" />
              </span>
            </div>
            <div className="px-[22px] pt-[22px] pb-1.5 font-mono text-sm leading-[1.9]">
              <span className="block text-[#a3a3a3]">
                <span className="text-[#ededed]">$</span> whoami
              </span>
              <span className="block pl-[22px] text-[#8a8a8a]">
                {t("term_whoami_prefix")}{" "}
                <strong className="font-medium text-[#ededed]">{t("term_role")}</strong>
              </span>
              <span className="block text-[#a3a3a3]">
                <span className="text-[#ededed]">$</span> cat cv.md
              </span>
              <span className="block pl-[22px] text-[#8a8a8a] lowercase">{t("role")}</span>
              <span className="block pl-[22px] text-[#8a8a8a]">
                {t("term_location")}
                <span
                  className="cursor-blink ml-1.5 inline-block h-4 w-[9px] bg-[#ededed] align-[-2px] animate-[blink_1.1s_steps(1)_infinite]"
                  aria-hidden="true"
                />
              </span>
            </div>
            <figure className="m-[18px_22px_22px] flex w-[calc(100%-44px)] max-w-[300px] flex-col overflow-hidden rounded-lg border border-white/12 bg-[#111111]">
              <div className="relative aspect-[4/5] w-full">
                <Image
                  src="/me/IMG_0781.JPG"
                  alt={t("photo_alt")}
                  fill
                  priority
                  sizes="(min-width: 1024px) 300px, 220px"
                  className="object-cover object-[50%_12%]"
                />
              </div>
            </figure>
          </div>
        </div>
      </section>

      <Experience />

      <Education />

      <Projects />
    </div>
  );
}
