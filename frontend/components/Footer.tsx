"use client";

import { useTranslations } from "next-intl";

const Footer = () => {
  const t = useTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10">
      <div className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-7 font-mono text-[12.5px] text-[#8a8a8a] md:px-8">
        <span>~/angel-matos — {t("rights", { year: currentYear })}</span>
        <span className="hidden sm:inline">react · typescript · java · c#</span>
        <a
          href="mailto:angelrmatoz@gmail.com"
          className="inline-flex min-h-11 items-center transition-colors hover:text-[#ededed]"
        >
          angelrmatoz@gmail.com
        </a>
      </div>
    </footer>
  );
};

export default Footer;
