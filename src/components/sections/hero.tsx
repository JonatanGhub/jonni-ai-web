import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { Hologram } from '@/components/hologram';

export async function Hero() {
  const t = await getTranslations('hero');
  const locale = await getLocale();
  const u = await getTranslations('ui');

  return (
    <section
      id="top"
      className="relative mx-auto flex min-h-[90svh] max-w-6xl flex-col justify-center px-5 pb-20 pt-10"
    >
      {/* Ambiente: red de agentes rotando. No interactúa ni reacciona al scroll. */}
      <Hologram className="absolute right-0 top-1/2 -z-10 h-[min(78vh,680px)] w-full -translate-y-1/2 opacity-70 lg:left-auto lg:w-[62%]" />

      <div className="grid items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
        {/* Texto */}
        <div>
          <p className="tech-label" data-reveal>
            {t('eyebrow')}
          </p>

          <h1
            data-reveal
            className="mt-5 text-balance text-[clamp(2.6rem,7vw,5rem)] font-bold leading-[0.98] text-[var(--color-ink)]"
          >
            {t('name')}
          </h1>

          <p
            data-reveal
            className="mt-6 max-w-xl font-mono text-[14px] leading-relaxed tracking-wide text-[var(--color-copper-bright)]"
          >
            {t('roles')}
          </p>

          <p
            data-reveal
            className="mt-7 max-w-xl text-[17.5px] leading-relaxed text-[var(--color-ink-muted)]"
          >
            {t('intro')}
          </p>

          <div data-reveal className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="rounded-[3px] bg-[var(--color-copper)] px-6 py-3.5 text-[15px] font-semibold text-[var(--color-graphite-900)] transition-colors hover:bg-[var(--color-copper-bright)]"
            >
              {t('ctaProjects')}
            </a>
            <a
              href="#contact"
              className="rounded-[3px] border border-[var(--color-line-strong)] px-6 py-3.5 text-[15px] font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-copper)]"
            >
              {t('ctaContact')}
            </a>
            <a
              href={`/cv-${locale}`}
              className="px-1 py-3.5 font-mono text-[13px] text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-copper)]"
            >
              {t('ctaDownload')}
            </a>
          </div>
        </div>

        {/* Retrato con marco de plano técnico */}
        <div data-reveal className="relative mx-auto w-full max-w-[320px] lg:mx-0 lg:ml-auto">
          <div className="blueprint-card overflow-hidden p-2">
            <Image
              src="/brand/jonatan-hero.webp"
              alt="Jonatan García Ripollés"
              width={600}
              height={800}
              priority
              sizes="(max-width: 1024px) 320px, 400px"
              className="w-full contrast-[1.03]"
            />
          </div>
          {/* Anotación técnica bajo la foto */}
          <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-faint)]">
            <span>{u('figure')}</span>
            <span>{u('location')}</span>
          </div>
        </div>
      </div>

      {/* Indicador de scroll */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--color-ink-faint)]"
      >
        <span className="animate-pulse">scroll ↓</span>
      </div>
    </section>
  );
}
