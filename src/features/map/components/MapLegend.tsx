import { StyleSheet, Text, View } from 'react-native';

type MapLegendProps = {
  bottomInset: number;
};

export function MapLegend({ bottomInset }: MapLegendProps) {
  return (
    <View
      pointerEvents="none"
      style={[styles.container, { bottom: Math.max(bottomInset, 12) + 12 }]}>
      <View style={styles.line} />
      <Text style={styles.text}>Périmètre du réseau Yélo</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  line: {
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#208AEF',
  },
  text: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
});
