import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

type SobrietyDeclarationButtonProps = {
  bottomInset: number;
};

export function SobrietyDeclarationButton({ bottomInset }: SobrietyDeclarationButtonProps) {
  return (
    <Link asChild href="/sobriety">
      <Pressable
        accessibilityRole="button"
        // Slot de <Link asChild> n'accepte qu'un style aplati, pas un tableau.
        style={StyleSheet.flatten([
          styles.button,
          { bottom: Math.max(bottomInset, 12) + 12 },
        ])}>
        <Text style={styles.text}>Déclarer ma fin de soirée</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 18,
    backgroundColor: '#208AEF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
