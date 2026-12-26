import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';

import { getBudget, getTransactions, updateBudget } from '../../../services/api';
import {
  calculerBudgetRestant,
  depensesParCategorie,
  filtrerParMois,
  totalDepenses,
} from '../../../utils/calculs';
import { Transaction } from '../../../types/transaction';
import FilterButton from '../../components/FilterButton';

export default function StatistiquesScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState(500);
  const [nouveauBudget, setNouveauBudget] = useState('500');
  const [mois, setMois] = useState('2026-12');
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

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
      setNouveauBudget(String(dataBudget.montantMensuel));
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

  async function enregistrerBudget() {
    const montant = Number(nouveauBudget.replace(',', '.'));

    if (!Number.isFinite(montant) || montant <= 0) {
      setMessage('Le budget doit être strictement positif');
      return;
    }

    try {
      const resultat = await updateBudget(montant);
      setBudget(resultat.montantMensuel);
      setMessage('Budget mis à jour');
    } catch (e) {
      setMessage('Impossible de mettre à jour le budget');
    }
  }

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
  const depenses = totalDepenses(transactionsMois);
  const budgetRestant = calculerBudgetRestant(budget, transactionsMois);
  const categories = depensesParCategorie(transactionsMois);

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Statistiques</Text>
     <Text style={styles.sousTitre}>
  {mois === '2026-12' ? 'Décembre 2026' : 'Novembre 2026'}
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
        <Text style={styles.label}>Budget mensuel (MAD)</Text>
        <TextInput
          style={styles.input}
          value={nouveauBudget}
          onChangeText={setNouveauBudget}
          keyboardType="decimal-pad"
          placeholder="500"
        />
        <Button title="Modifier le budget" onPress={enregistrerBudget} />
        {message !== '' && <Text>{message}</Text>}
      </View>

      <View style={styles.carte}>
        <Text>Dépenses du mois : {depenses} MAD</Text>
        <Text style={budgetRestant < 0 ? styles.negatif : undefined}>
          Budget restant : {budgetRestant} MAD
        </Text>
        {budgetRestant < 0 && (
          <Text style={styles.negatif}>Budget dépassé</Text>
        )}
      </View>

      <Text style={styles.section}>Dépenses par catégorie</Text>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.categorie}
        ListEmptyComponent={<Text>Aucune dépense ce mois-ci</Text>}
        renderItem={({ item }) => (
          <View style={styles.ligne}>
            <Text>{item.categorie}</Text>
            <Text style={styles.montant}>{item.total} MAD</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 16, backgroundColor: '#f5f5f5' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  titre: { fontSize: 28, fontWeight: 'bold' },
  sousTitre: { fontSize: 16, color: '#555' },
  ligne: { flexDirection: 'row', gap: 8 },
  section: { fontSize: 18, fontWeight: 'bold' },
  carte: { backgroundColor: 'white', padding: 16, borderRadius: 12, gap: 10 },
  label: { fontSize: 14, color: '#555' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  montant: { fontWeight: 'bold' },
  negatif: { color: 'red', fontWeight: 'bold' },
  erreur: { color: 'red', fontSize: 16 },
});