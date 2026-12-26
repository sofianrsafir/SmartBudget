import { StyleSheet, Text, View } from 'react-native';

type Props = {
  label: string;
  valeur: string;
};

export default function StatCard({ label, valeur }: Props) {
  return (
    <View style={styles.carte}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.valeur}>{valeur}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    gap: 6,
  },
  label: { fontSize: 14, color: '#555' },
  valeur: { fontSize: 20, fontWeight: 'bold' },
});