import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Transaction } from '../../types/transaction';

type Props = {
  transaction: Transaction;
  onPress: () => void;
};

export default function TransactionCard({ transaction, onPress }: Props) {
  const estRevenu = transaction.type === 'revenu';

  return (
    <Pressable style={styles.carte} onPress={onPress}>
      <View>
        <Text style={styles.libelle}>{transaction.libelle}</Text>
        <Text style={styles.details}>
          {transaction.categorie} - {transaction.date}
        </Text>
      </View>
      <Text style={[styles.montant, estRevenu ? styles.revenu : styles.depense]}>
        {estRevenu ? '+' : '-'}{transaction.montant} MAD
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  libelle: { fontSize: 16, fontWeight: 'bold' },
  details: { color: '#555', marginTop: 4 },
  montant: { fontSize: 16, fontWeight: 'bold' },
  revenu: { color: 'green' },
  depense: { color: 'red' },
});