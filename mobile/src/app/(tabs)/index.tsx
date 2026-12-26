import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { getBudget, getTransactions } from '../../../services/api';
import {
  calculerBudgetRestant,
  calculerSolde,
  filtrerParMois,
  totalDepenses,
  totalRevenus,
} from '../../../utils/calculs';
import { Transaction } from '../../../types/transaction';
import FilterButton from '../../components/FilterButton';
import StatCard from '../../components/StatCard';

export default function AccueilScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState(500);
  const [mois, setMois] = useState('2026-12');
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    try {
      setChargement(true);
      setErreur('');
      const [dataTransactions, dataBudget] = await Promise.all([
        getTransactions(),
        getBudget(),
      ]);
      setTransactions(dataTransactions);
      setBudget(dataBudget.montantMensuel);
    } catch (e) {
      setErreur('Impossible de contacter le serveur');
    } finally {
      setChargement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger])
  );

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" />
        <Text>Chargement...</Text>
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.erreur}>{erreur}</Text>
        <Button title="Réessayer" onPress={charger} />
      </View>
    );
  }

  const transactionsMois = filtrerParMois(transactions, mois);
  const revenus = totalRevenus(transactionsMois);
  const depenses = totalDepenses(transactionsMois);
  const solde = calculerSolde(transactionsMois);
  const budgetRestant = calculerBudgetRestant(budget, transactionsMois);

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>SmartBudget</Text>
      <Text style={styles.sousTitre}>
  Mois : {mois === '2026-12' ? 'décembre 2026' : 'novembre 2026'}
</Text>

<View style={styles.ligne}>
  <FilterButton
    label="Décembre 2026"
    actif={mois === '2026-12'}
    onPress={() => setMois('2026-12')}
  />
  <FilterButton
    label="Novembre 2026"
    actif={mois === '2026-11'}
    onPress={() => setMois('2026-11')}
  />
</View>

      <View style={styles.carte}>
        <Text style={styles.label}>Solde du mois</Text>
        <Text style={styles.montant}>{solde} MAD</Text>
      </View>

      <View style={styles.carte}>
        <Text style={styles.label}>Budget restant</Text>
        <Text style={[styles.montant, budgetRestant < 0 && styles.negatif]}>
          {budgetRestant} MAD
        </Text>
        <Text>{depenses} MAD utilisés sur {budget} MAD</Text>
        {budgetRestant < 0 && (
          <Text style={styles.negatif}>Budget dépassé</Text>
        )}
      </View>

      <View style={styles.ligne}>
        <StatCard label="Revenus" valeur={`${revenus} MAD`} />
        <StatCard label="Dépenses" valeur={`${depenses} MAD`} />
      </View>

      <Button
        title="+ Nouvelle transaction"
        onPress={() => router.push('/transactions/form')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 16, backgroundColor: '#f5f5f5' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  titre: { fontSize: 28, fontWeight: 'bold' },
  sousTitre: { fontSize: 16, color: '#555' },
  carte: { backgroundColor: 'white', padding: 16, borderRadius: 12, gap: 6 },
  ligne: { flexDirection: 'row', gap: 12 },
  demi: { flex: 1 },
  label: { fontSize: 14, color: '#555' },
  montant: { fontSize: 26, fontWeight: 'bold' },
  montantPetit: { fontSize: 20, fontWeight: 'bold' },
  negatif: { color: 'red', fontWeight: 'bold' },
  erreur: { color: 'red', fontSize: 16 },
});