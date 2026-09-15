import { Pressable, StyleSheet, Text, View } from 'react-native';

type LocationPermissionBannerProps = {
  canAskAgain: boolean;
  onPermissionAction: () => void;
};

export function LocationPermissionBanner({
  canAskAgain,
  onPermissionAction,
}: LocationPermissionBannerProps) {
  const actionLabel = canAskAgain ? 'Autoriser la localisation' : 'Ouvrir les paramètres';

  return (
    <View accessibilityLiveRegion="assertive" style={styles.banner}>
      <Text style={styles.title}>Localisation désactivée</Text>
      <Text style={styles.message}>
        Autorisez la géolocalisation pour afficher votre position sur la carte.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPermissionAction}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
        <Text style={styles.buttonText}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    gap: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FDBA74',
    borderRadius: 16,
    backgroundColor: '#FFF7ED',
    shadowColor: '#7C2D12',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 7,
    elevation: 5,
  },
  title: {
    color: '#9A3412',
    fontSize: 16,
    fontWeight: '800',
  },
  message: {
    color: '#7C2D12',
    fontSize: 13,
    lineHeight: 18,
  },
  button: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#208AEF',
  },
  buttonPressed: {
    opacity: 0.78,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
