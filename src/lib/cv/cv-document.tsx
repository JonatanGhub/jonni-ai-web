import fs from 'node:fs';
import path from 'node:path';
import { Document, Font, Image, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { type CvLocale, getCvContent } from './content';

/**
 * CV en PDF — misma identidad visual que jonni-ai.com, no un volcado de texto.
 *
 * Traslada el lenguaje de la web (Archivo para titulares, IBM Plex Sans para
 * cuerpo, IBM Plex Mono para anotaciones técnicas, acento cobre, reglas finas,
 * etiquetas en versalitas) a una paleta CLARA: el grafito de pantalla se come
 * el tóner al imprimir y algunos filtros ATS leen peor sobre fondo oscuro.
 * Decisión de Jonatan (2026-07-31).
 */

const FONT_DIR = path.join(process.cwd(), 'public', 'fonts');
const f = (file: string) => path.join(FONT_DIR, file);

// Las fuentes se registran una sola vez por proceso: el módulo se importa desde
// las dos rutas (/cv-es y /cv-en) y registrar de nuevo es trabajo tirado.
let fontsReady = false;
function registerFonts() {
  if (fontsReady) return;
  Font.register({
    family: 'Archivo',
    fonts: [
      { src: f('Archivo-SemiBold.ttf'), fontWeight: 600 },
      { src: f('Archivo-Bold.ttf'), fontWeight: 700 },
    ],
  });
  Font.register({
    family: 'PlexSans',
    fonts: [
      { src: f('IBMPlexSans-Regular.ttf'), fontWeight: 400 },
      { src: f('IBMPlexSans-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
      { src: f('IBMPlexSans-SemiBold.ttf'), fontWeight: 600 },
    ],
  });
  Font.register({
    family: 'PlexMono',
    fonts: [
      { src: f('IBMPlexMono-Regular.ttf'), fontWeight: 400 },
      { src: f('IBMPlexMono-Medium.ttf'), fontWeight: 500 },
    ],
  });
  // Sin guionado automático: parte mal en español y ensucia el bloque de texto.
  Font.registerHyphenationCallback((word) => [word]);
  fontsReady = true;
}

// Paleta clara derivada de la web: mismo cobre, misma tinta grafito.
// El cobre de pantalla (#c87d4b) pierde contraste sobre papel → se oscurece.
const COPPER = '#a75f2f';
const COPPER_SOFT = '#c88a5f';
const INK = '#14181d';
const INK_MUTED = '#4d5259';
const INK_FAINT = '#7f858c';
const LINE = '#e4ddd3';
const PAPER_ALT = '#f6f2ec';

const styles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 40,
    paddingHorizontal: 40,
    fontSize: 9,
    fontFamily: 'PlexSans',
    color: INK,
    lineHeight: 1.5,
  },

  /* ── Cabecera ── */
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 18 },
  headMain: { flex: 1 },
  label: {
    fontFamily: 'PlexMono',
    fontSize: 7,
    letterSpacing: 1.6,
    color: COPPER,
    textTransform: 'uppercase',
  },
  name: {
    fontFamily: 'Archivo',
    fontWeight: 700,
    fontSize: 25,
    letterSpacing: -0.9,
    lineHeight: 1.05,
    marginTop: 6,
    color: INK,
  },
  roles: {
    fontFamily: 'PlexMono',
    fontSize: 8,
    lineHeight: 1.45,
    color: COPPER,
    marginTop: 7,
    maxWidth: 340,
  },
  photo: { width: 82, height: 104, objectFit: 'cover', borderRadius: 2 },
  photoFrame: { padding: 3, borderWidth: 0.8, borderColor: COPPER_SOFT, borderRadius: 3 },

  /* ── Reglas y bandas ── */
  ruleThick: { marginTop: 14, height: 2, backgroundColor: COPPER },
  ruleThin: { height: 0.7, backgroundColor: LINE },

  metaRow: {
    marginTop: 9,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  metaYear: { fontFamily: 'PlexMono', fontWeight: 500, fontSize: 7.6, color: COPPER },
  metaLabel: { fontFamily: 'PlexMono', fontSize: 7.6, color: INK_MUTED },
  metaSep: { fontSize: 7.6, color: COPPER_SOFT, marginHorizontal: 3 },

  contactRow: { marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  contactItem: { fontFamily: 'PlexMono', fontSize: 7.8, color: INK_MUTED },
  link: { fontFamily: 'PlexMono', fontSize: 7.8, color: COPPER, textDecoration: 'none' },

  lead: { marginTop: 11, fontSize: 9.2, lineHeight: 1.5, color: INK_MUTED },

  /* ── Cita del manifiesto ── */
  quoteWrap: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
    backgroundColor: PAPER_ALT,
    paddingVertical: 8.5,
    paddingHorizontal: 11,
    borderRadius: 2,
  },
  quoteBar: { width: 2, backgroundColor: COPPER, borderRadius: 1 },
  quote: {
    flex: 1,
    fontFamily: 'Archivo',
    fontWeight: 600,
    fontSize: 9.8,
    lineHeight: 1.34,
    letterSpacing: -0.2,
    color: INK,
  },

  /* ── Secciones ── */
  sectionHead: { marginTop: 17, marginBottom: 8 },
  sectionTitle: {
    fontFamily: 'PlexMono',
    fontSize: 7.4,
    letterSpacing: 1.6,
    color: COPPER,
    textTransform: 'uppercase',
    marginBottom: 5,
  },

  body: { flexDirection: 'row', gap: 22, marginTop: 0 },
  colMain: { flex: 1.62 },
  colSide: { flex: 1 },

  /* ── Entradas de experiencia / formación ── */
  entry: { marginBottom: 7 },
  entryHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  entryRole: { fontFamily: 'PlexSans', fontWeight: 600, fontSize: 9.6, color: INK, flex: 1 },
  entryPeriod: { fontFamily: 'PlexMono', fontSize: 7.4, color: INK_FAINT },
  entryOrg: { fontFamily: 'PlexMono', fontSize: 8, color: COPPER, marginTop: 1.5 },
  entryDesc: { marginTop: 2.5, fontSize: 8.2, lineHeight: 1.4, color: INK_MUTED },

  /* ── Lateral: stack ── */
  stackGroup: { marginBottom: 7 },
  stackGroupTitle: { fontFamily: 'PlexSans', fontWeight: 600, fontSize: 8.4, color: INK, marginBottom: 2.5 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  chip: {
    fontFamily: 'PlexMono',
    fontSize: 6.8,
    color: INK_MUTED,
    borderWidth: 0.6,
    borderColor: LINE,
    borderRadius: 1.5,
    paddingVertical: 1.6,
    paddingHorizontal: 3.4,
  },
  sideLine: { fontSize: 8.4, lineHeight: 1.5, color: INK_MUTED },

  /* ── Proyectos ── */
  cardRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    width: '48.4%',
    borderWidth: 0.7,
    borderColor: LINE,
    borderRadius: 2,
    padding: 9,
    marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  cardNum: { fontFamily: 'PlexMono', fontWeight: 500, fontSize: 7.4, color: COPPER },
  cardTag: {
    fontFamily: 'PlexMono',
    fontSize: 6.4,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: COPPER,
    borderWidth: 0.6,
    borderColor: COPPER_SOFT,
    borderRadius: 1.5,
    paddingVertical: 1.4,
    paddingHorizontal: 3.4,
  },
  cardName: {
    fontFamily: 'Archivo',
    fontWeight: 600,
    fontSize: 11,
    letterSpacing: -0.3,
    color: INK,
    marginTop: 6,
  },
  cardDesc: { marginTop: 3.5, fontSize: 8, lineHeight: 1.45, color: INK_MUTED },
  bulletRow: { flexDirection: 'row', gap: 4.5, marginTop: 4 },
  bulletDash: { fontFamily: 'PlexMono', fontSize: 7.4, color: COPPER },
  bulletText: { flex: 1, fontFamily: 'PlexMono', fontSize: 7.2, lineHeight: 1.45, color: INK_MUTED },

  /* ── Método ── */
  methodRow: { flexDirection: 'row', gap: 14, marginTop: 2 },
  methodItem: { flex: 1 },
  methodIndex: { fontFamily: 'Archivo', fontWeight: 700, fontSize: 15, color: COPPER_SOFT, lineHeight: 1 },
  methodTitle: { fontFamily: 'PlexSans', fontWeight: 600, fontSize: 8.8, color: INK, marginTop: 5 },
  methodBody: { marginTop: 3, fontSize: 7.8, lineHeight: 1.45, color: INK_MUTED },

  /* ── Pie ── */
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 40,
    right: 40,
    borderTopWidth: 0.7,
    borderTopColor: LINE,
    paddingTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerText: { fontFamily: 'PlexMono', fontSize: 7, color: INK_FAINT },
  footerRight: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  qr: { width: 34, height: 34 },
});

/**
 * El retrato se pasa como buffer, no como ruta: dar una ruta de fichero a
 * <Image> falla en silencio dentro del runtime standalone y deja el marco
 * vacío. JPEG a propósito — @react-pdf no decodifica WebP.
 */
let photoCache: { data: Buffer; format: 'jpg' } | null = null;
function readPhoto() {
  if (!photoCache) {
    const file = path.join(process.cwd(), 'public', 'brand', 'jonatan-cv.jpg');
    photoCache = { data: fs.readFileSync(file), format: 'jpg' };
  }
  return photoCache;
}

/** Convierte "A · B · C" en fichas, como las del stack en la web. */
function chips(items: string) {
  return items
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function CvDocument({ locale, qrDataUri }: { locale: CvLocale; qrDataUri: string }) {
  registerFonts();
  const c = getCvContent(locale);
  const photo = readPhoto();

  const foot = (
    <View style={styles.footer} fixed>
      <Text style={styles.footerText}>{c.tagline}</Text>
      <View style={styles.footerRight}>
        <Text style={styles.footerText}>{c.site}</Text>
        <Image src={qrDataUri} style={styles.qr} />
      </View>
    </View>
  );

  return (
    <Document title={`${c.name} — CV`} author={c.name} subject={c.roles}>
      {/* ── Página 1: perfil, trayectoria, stack ── */}
      <Page size="A4" style={styles.page}>
        <View style={styles.headRow}>
          <View style={styles.headMain}>
            <Text style={styles.label}>{c.profileLabel}</Text>
            <Text style={styles.name}>{c.name}</Text>
            <Text style={styles.roles}>{c.roles}</Text>
          </View>
          <View style={styles.photoFrame}>
            <Image src={photo} style={styles.photo} />
          </View>
        </View>

        <View style={styles.ruleThick} />

        <View style={styles.metaRow}>
          {c.timeline.map((item, i) => (
            <View key={item.year} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
              {i > 0 && <Text style={styles.metaSep}>/</Text>}
              <Text style={styles.metaYear}>{item.year}</Text>
              <Text style={styles.metaLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.contactRow}>
          <Text style={styles.contactItem}>{c.location}</Text>
          <Text style={styles.contactItem}>{c.phone}</Text>
          <Text style={styles.contactItem}>{c.email}</Text>
          <Link src={c.siteUrl} style={styles.link}>
            {c.site}
          </Link>
          <Link src={c.githubUrl} style={styles.link}>
            {c.github}
          </Link>
          <Link src={c.linkedinUrl} style={styles.link}>
            {c.linkedin}
          </Link>
        </View>

        <Text style={styles.lead}>{c.intro}</Text>

        <View style={styles.quoteWrap}>
          <View style={styles.quoteBar} />
          <Text style={styles.quote}>{c.quote}</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.colMain}>
            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>{c.experienceLabel}</Text>
            <View style={[styles.ruleThin, { marginBottom: 8 }]} />
            {c.experience.map((e, i) => (
              <View key={i} style={styles.entry} wrap={false}>
                <View style={styles.entryHead}>
                  <Text style={styles.entryRole}>{e.role}</Text>
                  <Text style={styles.entryPeriod}>{e.period}</Text>
                </View>
                <Text style={styles.entryOrg}>{e.org}</Text>
                <Text style={styles.entryDesc}>{e.desc}</Text>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 11 }]}>{c.educationLabel}</Text>
            <View style={[styles.ruleThin, { marginBottom: 7 }]} />
            {c.education.map((e, i) => (
              <View key={i} style={styles.entry} wrap={false}>
                <View style={styles.entryHead}>
                  <Text style={styles.entryRole}>{e.role}</Text>
                  <Text style={styles.entryPeriod}>{e.period}</Text>
                </View>
                <Text style={styles.entryOrg}>{e.org}</Text>
                <Text style={styles.entryDesc}>{e.desc}</Text>
              </View>
            ))}
          </View>

          <View style={styles.colSide}>
            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>{c.stackTitle}</Text>
            <View style={[styles.ruleThin, { marginBottom: 8 }]} />
            {c.stack.map((group, i) => (
              <View key={i} style={styles.stackGroup}>
                <Text style={styles.stackGroupTitle}>{group.title}</Text>
                <View style={styles.chipRow}>
                  {chips(group.items).map((item) => (
                    <Text key={item} style={styles.chip}>
                      {item}
                    </Text>
                  ))}
                </View>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 10 }]}>{c.languagesLabel}</Text>
            <View style={[styles.ruleThin, { marginBottom: 6 }]} />
            <Text style={styles.sideLine}>{c.languages}</Text>

          </View>
        </View>

        {foot}
      </Page>

      {/* ── Página 2: proyectos y método ── */}
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>{c.projectsLabel}</Text>
        <View style={styles.ruleThick} />
        <Text style={[styles.lead, { marginTop: 10, fontSize: 8.8 }]}>{c.projectsLead}</Text>

        <View style={[styles.cardRow, { marginTop: 12 }]}>
          {c.projects.map((p) => (
            <View key={p.num} style={styles.card} wrap={false}>
              <View style={styles.cardTop}>
                <Text style={styles.cardNum}>[{p.num}]</Text>
                <Text style={styles.cardTag}>{p.tag}</Text>
              </View>
              <Text style={styles.cardName}>{p.name}</Text>
              <Text style={styles.cardDesc}>{p.desc}</Text>
              {[p.b1, p.b2].map((b) => (
                <View key={b} style={styles.bulletRow}>
                  <Text style={styles.bulletDash}>—</Text>
                  <Text style={styles.bulletText}>{b}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 6 }]}>{c.methodLabel}</Text>
        <View style={[styles.ruleThin, { marginBottom: 10 }]} />
        <View style={styles.methodRow}>
          {c.method.map((mth, i) => (
            <View key={i} style={styles.methodItem}>
              <Text style={styles.methodIndex}>0{i + 1}</Text>
              <Text style={styles.methodTitle}>{mth.title}</Text>
              <Text style={styles.methodBody}>{mth.body}</Text>
            </View>
          ))}
        </View>

        {foot}
      </Page>
    </Document>
  );
}
