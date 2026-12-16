"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";

interface Repo {
  name: string;
  description?: string | null;
  url: string;
  stargazerCount?: number | null;
  primaryLanguage?: { name?: string | null } | null;
  homepageUrl?: string | null;
}

const FEATURED_REPOS = new Set(["lexrd-app", "JobFinder-AI", "cover-rd"]);

export const Projects = () => {
  const t = useTranslations("Projects");
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadRepos = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const query = `query Pinned($username: String!) { pinnedRepos(username: $username) { name description url stargazerCount primaryLanguage { name } homepageUrl } }`;
      const variables = { username: "Angelrmatoz" };

      // Lógica de conexión con fallback (Si local falla, usa Vercel)
      const localUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      const vercelUrl = process.env.NEXT_PUBLIC_API_VERCEL_URL;
      const isLocalHost =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1");

      const fetchData = async (url: string) => {
        return await fetch(`${url.replace(/\/$/, "")}/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, variables }),
        });
      };

      let res;
      // Solo intentamos localUrl si estamos en local o si no apunta a localhost
      const shouldTryLocal = isLocalHost || !localUrl.includes("localhost");

      if (shouldTryLocal) {
        try {
          res = await fetchData(localUrl);
        } catch {
          // Si el local no responde, usamos el de Vercel si es diferente
          if (vercelUrl && localUrl !== vercelUrl) {
            res = await fetchData(vercelUrl);
          } else {
            throw new Error("No API URL available");
          }
        }
      } else if (vercelUrl) {
        res = await fetchData(vercelUrl);
      } else {
        throw new Error("No API URL available");
      }

      if (!res.ok) {
        throw new Error(`Network error: ${res.status} ${res.statusText}`);
      }

      const json = await res.json();
      if (json.errors) {
        throw new Error("GraphQL errors");
      }

      const data = json.data?.pinnedRepos ?? [];
      setRepos(data);
    } catch (err: unknown) {
      console.error("Error fetching pinned repos:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  return (
    <section id="projects" className="scroll-mt-20 border-b border-white/12" aria-labelledby="titulo-proyectos">
      <div className="mx-auto w-full max-w-[1160px] px-5 py-16 md:px-8 md:py-24">
        <p className="mb-3.5 font-mono text-xs tracking-[0.14em] text-[#8a8a8a] uppercase">
          <span className="text-[#ededed]">03</span> — {t("eyebrow")}
        </p>
        <h2
          id="titulo-proyectos"
          className="mb-3.5 text-[clamp(32px,4.2vw,46px)] leading-[1.12] font-semibold tracking-[-0.03em] text-[#ededed]"
        >
          {t("title")}
        </h2>
        <p className="mb-[52px] max-w-[620px] text-[16.5px] text-[#a3a3a3]">{t("lead")}</p>

        {loading ? (
          <>
            <p className="sr-only">{t("loading")}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse flex-col gap-3 rounded-[10px] border border-white/12 bg-[#0a0a0a] p-6"
                >
                  <div className="h-[18px] w-3/5 rounded bg-[#161616]" />
                  <div className="h-3 w-full rounded bg-[#161616]" />
                  <div className="h-3 w-4/5 rounded bg-[#161616]" />
                  <div className="h-3 w-2/3 rounded bg-[#161616]" />
                </div>
              ))}
            </div>
          </>
        ) : error ? (
          <div className="mx-auto max-w-[560px] rounded-[10px] border border-white/12 bg-[#0a0a0a] p-[22px]">
            <p className="mb-4 font-mono text-[11px] tracking-[0.12em] text-[#8a8a8a] uppercase">
              Error
            </p>
            <p className="mb-[18px] text-[14.5px] text-[#a3a3a3]">
              <strong className="mb-1 block text-[15.5px] font-semibold text-[#ededed]">
                {t("error_title")}
              </strong>
              {t("error_desc")}
            </p>
            <button
              type="button"
              onClick={loadRepos}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-white/25 bg-transparent px-[18px] py-2.5 text-[14.5px] font-semibold text-[#ededed] transition-colors hover:border-[#ededed] hover:bg-[#ededed] hover:text-black"
            >
              {t("retry")}
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((repo) => {
              const featured = FEATURED_REPOS.has(repo.name);
              return (
                <article
                  key={repo.name}
                  className={`flex flex-col gap-2.5 rounded-[10px] border bg-[#0a0a0a] p-6 transition-colors hover:border-white/35 hover:bg-[#111111] ${
                    featured ? "border-white/25" : "border-white/12"
                  }`}
                >
                  {featured && (
                    <p className="font-mono text-[11px] tracking-[0.12em] text-[#ededed] uppercase">
                      <span aria-hidden="true" className="text-[#8a8a8a]">
                        [{" "}
                      </span>
                      {t("featured")}
                      <span aria-hidden="true" className="text-[#8a8a8a]">
                        {" "}
                        ]
                      </span>
                    </p>
                  )}
                  <h3 className="text-xl leading-snug font-semibold tracking-[-0.02em] text-[#ededed]">
                    {repo.name}
                  </h3>
                  <p className="flex-1 text-[15px] text-[#a3a3a3]">
                    {repo.description || t("no_description")}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-white/12 pt-3.5">
                    <span className="font-mono text-[12.5px] text-[#8a8a8a] lowercase">
                      {repo.primaryLanguage?.name}
                    </span>
                    <span className="flex items-center gap-4">
                      {repo.homepageUrl && (
                        <a
                          href={repo.homepageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("demo_aria", { name: repo.name })}
                          className="inline-flex min-h-11 items-center gap-1.5 text-[14.5px] font-semibold text-[#ededed] hover:underline hover:underline-offset-4"
                        >
                          Demo
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t("github_aria", { name: repo.name })}
                        className="inline-flex min-h-11 items-center gap-1.5 text-[14.5px] font-semibold text-[#ededed] hover:underline hover:underline-offset-4"
                      >
                        GitHub
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
