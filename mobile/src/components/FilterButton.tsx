import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  actif: boolean;
  onPress: () => void;
};

export default function FilterButton({ label, actif, onPress }: Props) {
  return (
    <Pressable
      style={[styles.bouton, actif && styles.boutonActif]}
      onPress={onPress}
    >
      <Text style={[styles.texte, actif && styles.texteActif]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  boutonActif: { backgroundColor: '#222', borderColor: '#222' },
  texte: { color: '#222' },
  texteActif: { color: 'white', fontWeight: 'bold' },
});