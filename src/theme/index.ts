import { StyleSheet } from 'react-native';
export const colors = { paper: '#F7F4F2', surface: '#FFFFFF', ink: '#261D2D', muted: '#786E7D', line: '#E7DFE6', coral: '#EF4056', orange: '#F07819', rose: '#FFF0F2', danger: '#BD263D', green: '#26735C' };
export const fonts = { body: 'DMRegular', medium: 'DMSemibold', bold: 'DMBold', heading: 'Bricolage' };
export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, gap: 18, width: '100%', maxWidth: 640, alignSelf: 'center', paddingBottom: 36 },
  title: { fontFamily: fonts.heading, color: colors.ink, fontSize: 30, lineHeight: 36 },
  subtitle: { fontFamily: fonts.body, color: colors.muted, fontSize: 15, lineHeight: 23 },
  text: { fontFamily: fonts.body, color: colors.ink, fontSize: 15, lineHeight: 23 },
  label: { fontFamily: fonts.medium, color: colors.ink, fontSize: 13, marginBottom: 7 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 14, backgroundColor: colors.surface, color: colors.ink, fontFamily: fonts.body, fontSize: 16, minHeight: 50, paddingHorizontal: 15, paddingVertical: 13 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 20, padding: 18, gap: 14 },
  caption: { color: colors.muted, fontFamily: fonts.body, fontSize: 12, lineHeight: 18 },
});
