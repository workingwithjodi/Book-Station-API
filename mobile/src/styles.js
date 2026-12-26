import { Platform, StyleSheet } from 'react-native';
import { FONT } from './theme';

const noOutline = Platform.OS === 'web' ? { outlineStyle: 'none' } : {};

export function createStyles(t) {
  const button = {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
    minHeight: 42, paddingVertical: 9, paddingHorizontal: 18, borderRadius: 10,
  };
  const text = (size, font = FONT.body, color = t.text) => ({ fontFamily: font, fontSize: size, color });

  return StyleSheet.create({
    // kerangka: navbar di atas, sidebar di kiri, isi laman di kanan
    root: { flex: 1, backgroundColor: t.frame },
    body: { flex: 1, flexDirection: 'row' },
    content: { flex: 1, minWidth: 0, backgroundColor: t.bg, borderTopLeftRadius: 18, overflow: 'hidden' },

    navbar: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64, paddingHorizontal: 10 },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    brandWide: { width: 222 },
    logo: { width: 40, height: 40, borderRadius: 10, backgroundColor: t.ribbon, alignItems: 'center', justifyContent: 'center' },
    brandText: text(19, FONT.titleBold, t.frameText),
    search: {
      flex: 1, maxWidth: 520, flexDirection: 'row', alignItems: 'center', gap: 8, height: 42,
      paddingHorizontal: 12, borderRadius: 10, backgroundColor: t.frameSoft,
    },
    searchInput: { flex: 1, minWidth: 0, height: 42, ...text(15, FONT.body, t.frameText), ...noOutline },
    navRight: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4 },
    navAdd: { ...button, backgroundColor: t.ribbon, paddingHorizontal: 14 },
    navAddText: text(14, FONT.bold, t.ribbonText),
    user: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 6, padding: 4 },
    avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: t.frameSoft, alignItems: 'center', justifyContent: 'center' },
    avatarText: text(15, FONT.bold, t.frameText),
    userName: { ...text(14, FONT.semi, t.frameText), maxWidth: 160 },

    sidebar: { backgroundColor: t.frame, paddingHorizontal: 8, paddingBottom: 8 },
    sideItem: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44, borderRadius: 10, paddingHorizontal: 11, marginBottom: 2 },
    sideRail: { justifyContent: 'center', paddingHorizontal: 0 },
    sideActive: { backgroundColor: t.frameSoft },
    sideTab: { position: 'absolute', left: 0, top: 10, bottom: 10, width: 4, borderRadius: 2, backgroundColor: t.ribbon },
    sideLabel: { flex: 1, ...text(14.5, FONT.medium, t.frameMuted) },
    sideLabelActive: { color: t.frameText, fontFamily: FONT.bold },
    sideCount: text(12.5, FONT.semi, t.frameMuted),
    sideDivider: { height: 1, backgroundColor: t.frameSoft, marginVertical: 8, marginHorizontal: 6 },
    iconBtn: { padding: 9, borderRadius: 10 },

    // kepala laman
    page: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 1200, alignSelf: 'center' },
    pageNarrow: { maxWidth: 640, alignSelf: 'flex-start' },
    pageHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 14 },
    pageTitle: text(27, FONT.titleBold),
    pageSub: text(13.5, FONT.body, t.muted),
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14, alignItems: 'center' },
    chip: { paddingVertical: 7, paddingHorizontal: 13, borderRadius: 20, borderWidth: 1, borderColor: t.divider },
    chipActive: { backgroundColor: t.accent, borderColor: t.accent },
    chipText: text(13, FONT.semi, t.muted),
    chipTextActive: { color: t.onAccent },

    // sorotan "lanjutkan membaca"
    hero: { flexDirection: 'row', alignItems: 'center', gap: 18, backgroundColor: t.accentSoft, borderRadius: 18, padding: 18, marginBottom: 16 },
    heroTitle: text(21, FONT.title),
    heroSub: { ...text(13.5, FONT.body, t.muted), marginTop: 4, marginBottom: 12 },

    // kartu buku
    card: { flex: 1, backgroundColor: t.card, borderRadius: 14, borderWidth: 1, borderColor: t.divider, padding: 12, marginBottom: 12 },
    cardRow: { flex: 1, flexDirection: 'row', gap: 14 },
    cardBody: { flex: 1, minWidth: 0, justifyContent: 'space-between', gap: 8 },
    cardTitle: { ...text(17, FONT.title), lineHeight: 23 },
    cardSub: { ...text(13, FONT.body, t.muted), marginTop: 3 },
    cardHint: { ...text(12, FONT.medium, t.muted), marginTop: 6 },
    progressTrack: { height: 6, borderRadius: 3, backgroundColor: t.divider, overflow: 'hidden' },
    progressFill: { height: 6, borderRadius: 3, backgroundColor: t.accent },
    cardIcons: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: t.divider, marginTop: 10, paddingTop: 6 },
    ribbon: { position: 'absolute', top: 0, right: 8, width: 30, alignItems: 'center' },
    ribbonBody: { width: 30, paddingTop: 6, paddingBottom: 2, backgroundColor: t.ribbon, alignItems: 'center' },
    ribbonText: text(10, FONT.bold, t.ribbonText),
    ribbonTail: {
      width: 0, height: 0, borderLeftWidth: 15, borderRightWidth: 15, borderBottomWidth: 9,
      borderLeftColor: t.ribbon, borderRightColor: t.ribbon, borderBottomColor: 'transparent',
    },

    empty: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 20, gap: 12 },
    emptyText: { ...text(15, FONT.body, t.muted), textAlign: 'center', lineHeight: 23, maxWidth: 320 },
    errorBox: { backgroundColor: t.accentSoft, borderRadius: 10, padding: 12, margin: 12, marginBottom: 0 },
    errorText: text(14),
    banner: { backgroundColor: t.accentSoft, padding: 12 },
    bannerText: text(14, FONT.semi),
    bannerTrack: { height: 5, borderRadius: 3, backgroundColor: t.divider, marginTop: 8 },
    bannerFill: { height: 5, borderRadius: 3, backgroundColor: t.accent },

    // menu pilihan
    overlay: { flex: 1, backgroundColor: t.overlay, justifyContent: 'center', padding: 20 },
    sheet: { width: '100%', maxWidth: 400, alignSelf: 'center', backgroundColor: t.card, borderRadius: 18, padding: 10 },
    sheetTitle: { ...text(18, FONT.title), paddingHorizontal: 10, paddingTop: 8 },
    sheetSub: { ...text(13, FONT.body, t.muted), paddingHorizontal: 10, marginBottom: 4 },
    popupItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 10, borderRadius: 10 },
    popupText: text(15, FONT.medium),

    // formulir
    panel: { backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.divider, padding: 18, marginBottom: 12 },
    label: { ...text(13.5, FONT.semi), marginTop: 14, marginBottom: 6 },
    input: {
      ...text(15), backgroundColor: t.input, borderRadius: 10, borderWidth: 1, borderColor: t.divider,
      paddingHorizontal: 14, paddingVertical: 11,
    },
    segments: { flexDirection: 'row', gap: 6 },
    segment: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 9, borderRadius: 10, borderWidth: 1, borderColor: t.divider },
    segmentText: { ...text(13, FONT.semi, t.muted), textAlign: 'center' },
    segmentActive: { backgroundColor: t.accentSoft, borderColor: t.accent },
    segmentTextActive: { color: t.accent, fontFamily: FONT.bold },
    actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 22 },
    btnPrimary: { ...button, backgroundColor: t.accent },
    btnPrimaryText: text(14, FONT.bold, t.onAccent),
    btnLight: { ...button, borderWidth: 1, borderColor: t.divider },
    btnLightText: text(14, FONT.semi),
    link: text(13.5, FONT.bold, t.accent),
    meta: text(12.5, FONT.body, t.muted),

    // daftar penulis
    row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginBottom: 8, borderRadius: 14, borderWidth: 1, borderColor: t.divider, backgroundColor: t.card },
    rowTitle: text(16, FONT.title),
    rowSub: { ...text(13, FONT.body, t.muted), marginTop: 3 },
  });
}
