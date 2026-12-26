import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { getTransactions } from '../../../services/api';
import { filtrerParMois } from '../../../utils/calculs';
import { Transaction } from '../../../types/transaction';
import TransactionCard from '../../components/TransactionCard';
import SearchBar from '../../components/SearchBar';
import FilterButton from '../../components/FilterButton';
import EmptyState from '../../components/EmptyState';

type FiltreType = 'toutes' | 'revenu' | 'depense';

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recherche, setRecherche] = useState('');
  const [filtreType, setFiltreType] = useState<FiltreType>('toutes');
  const [filtreCategorie, setFiltreCategorie] = useState('toutes');
  const [mois, setMois] = useState('2026-12');
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const charger = useCallback(async () => {
    try {
      setChargement(true);
      setErreur('');
      const data = await getTransactions();
      setTransactions(data);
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
  const categories = [
    'toutes',
    ...Array.from(new Set(transactionsMois.map((t) => t.categorie))),
  ];

  const transactionsFiltrees = transactionsMois.filter((t) => {
    const correspondRecherche = t.libelle
      .toLowerCase()
      .includes(recherche.trim().toLowerCase());
    const correspondType = filtreType === 'toutes' || t.type === filtreType;
    const correspondCategorie =
      filtreCategorie === 'toutes' || t.categorie === filtreCategorie;
    return correspondRecherche && correspondType && correspondCategorie;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Transactions</Text>

      <View style={styles.ligneFiltres}>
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

      <SearchBar
        value={recherche}
        onChangeText={setRecherche}
        placeholder="Rechercher un libellé"
      />

      <View style={styles.ligneFiltres}>
        <FilterButton
          label="Toutes"
          actif={filtreType === 'toutes'}
          onPress={() => setFiltreType('toutes')}
        />
        <FilterButton
          label="Revenus"
          actif={filtreType === 'revenu'}
          onPress={() => setFiltreType('revenu')}
        />
        <FilterButton
          label="Dépenses"
          actif={filtreType === 'depense'}
          onPress={() => setFiltreType('depense')}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.ligneFiltres}>
          {categories.map((categorie) => (
            <FilterButton
              key={categorie}
              label={categorie === 'toutes' ? 'Toutes catégories' : categorie}
              actif={filtreCategorie === categorie}
              onPress={() => setFiltreCategorie(categorie)}
            />
          ))}
        </View>
      </ScrollView>

      <FlatList
        data={transactionsFiltrees}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <EmptyState message="Aucune transaction trouvée" />
        }
        renderItem={({ item }) => (
          <TransactionCard
            transaction={item}
            onPress={() => router.push(`/transactions/${item.id}`)}
          />
        )}
      />

      <Button
        title="+ Ajouter une transaction"
        onPress={() => router.push('/transactions/form')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 14, backgroundColor: '#f5f5f5' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  titre: { fontSize: 28, fontWeight: 'bold' },
  ligneFiltres: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  erreur: { color: 'red', fontSize: 16 },
});