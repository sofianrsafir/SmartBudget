import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { deleteTransaction, getTransaction } from '../../../services/api';
import { Transaction } from '../../../types/transaction';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    if (!id) return;
    try {
      setChargement(true);
      setErreur('');
      const data = await getTransaction(id);
      setTransaction(data);
    } catch (e) {
      setErreur('Impossible de charger la transaction');
    } finally {
      setChargement(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger])
  );

  function confirmerSuppression() {
    Alert.alert(
      'Supprimer la transaction',
      'Voulez-vous vraiment supprimer cette transaction ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            try {
              await deleteTransaction(id);
              router.back();
            } catch (e) {
              Alert.alert('Erreur', 'Impossible de supprimer la transaction');
            }
          },
        },
      ]
    );
  }

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" />
        <Text>Chargement...</Text>
      </View>
    );
  }

  if (erreur || !transaction) {
    return (
      <View style={styles.centre}>
        <Text style={styles.erreur}>{erreur || 'Transaction introuvable'}</Text>
        <Button title="Réessayer" onPress={charger} />
      </View>
    );
  }

  const estRevenu = transaction.type === 'revenu';

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>{transaction.libelle}</Text>

      <View style={styles.carte}>
        <Text style={styles.label}>Montant</Text>
        <Text style={[styles.montant, estRevenu ? styles.revenu : styles.depense]}>
          {estRevenu ? '+' : '-'}{transaction.montant} MAD
        </Text>
      </View>

      <View style={styles.carte}>
        <Text>Type : {estRevenu ? 'Revenu' : 'Dépense'}</Text>
        <Text>Catégorie : {transaction.categorie}</Text>
        <Text>Date : {transaction.date}</Text>
      </View>

      <Button
        title="Modifier"
        onPress={() => router.push(`/transactions/form?id=${transaction.id}`)}
      />
      <Button
        title="Supprimer"
        color="red"
        onPress={confirmerSuppression}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 16, backgroundColor: '#f5f5f5' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  titre: { fontSize: 28, fontWeight: 'bold' },
  carte: { backgroundColor: 'white', padding: 16, borderRadius: 12, gap: 8 },
  label: { fontSize: 14, color: '#555' },
  montant: { fontSize: 26, fontWeight: 'bold' },
  revenu: { color: 'green' },
  depense: { color: 'red' },
  erreur: { color: 'red', fontSize: 16 },
});