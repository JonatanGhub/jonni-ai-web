import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

export async function Now() {
  const t = await getTranslations('now');

  return (
    <section id="now" className="sec-wide relative mx-auto max-w-6xl px-5">
      <p className="tech-label" data-reveal>
        {t('label')}
      </p>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
        <h2
          data-reveal
          className="d-h2 max-w-xl text-[var(--color-ink)]"
        >
          {t('title')}
        </h2>
        <p data-reveal className="max-w-md text-[17.5px] leading-relaxed text-[var(--color-ink-muted)]">
          {t('body')}
        </p>
      </div>

      <div className="mt-14 h-px w-full tech-rule" />

      {/* Estado del proyecto, sin cifras: es un proyecto propio en construcción,
          no una agencia con métricas que enseñar. */}
      <dl className="mt-10 grid gap-8 sm:grid-cols-3">
        <div className="sr-only">
          <dt>{t('stateLabel')}</dt>
        </div>
        {(['s1', 's2', 's3'] as const).map((k, i) => (
          <div key={k} data-reveal data-delay={i + 1}>
            <dt
              aria-hidden
              className="font-display text-[clamp(2.4rem,5vw,3.4rem)] font-bold leading-none text-[var(--color-copper)]"
            >
              0{i + 1}
            </dt>
            <dd className="mt-3 font-mono text-[13px] leading-relaxed text-[var(--color-ink-muted)]">
              {t(k)}
            </dd>
          </div>
        ))}
      </dl>

      <p
        data-reveal
        className="mt-10 flex items-baseline gap-2 font-mono text-[13px] leading-relaxed text-[var(--color-ink-muted)]"
      >
        <span className="shrink-0 uppercase tracking-[0.14em] text-[var(--color-copper)]">{t('focusLabel')}</span>
        <span>{t('focus')}</span>
      </p>

      {/* Plano ambiental, al modo docmo: rompe el bloque de texto sin explicar nada. */}
      <div data-reveal className="mt-14 overflow-hidden rounded-[3px] border border-[var(--color-line)]">
        <Image
          src="/brand/jonatan-working.webp"
          alt=""
          aria-hidden
          width={1920}
          height={1080}
          sizes="(max-width: 1152px) 100vw, 1152px"
          className="w-full"
        />
      </div>
    </section>
  );
}
