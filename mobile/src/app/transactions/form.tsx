import { useEffect, useState } from 'react';
import {
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import {
  createTransaction,
  getTransaction,
  updateTransaction,
} from '../../../services/api';
import { TransactionType } from '../../../types/transaction';
import FilterButton from '../../components/FilterButton';

export default function FormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const estModification = Boolean(id);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [type, setType] = useState<TransactionType>('depense');
  const [categorie, setCategorie] = useState('');
  const [date, setDate] = useState('2026-12-07');
  const [erreur, setErreur] = useState('');
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => {
    if (!id) return;

    getTransaction(id)
      .then((transaction) => {
        setLibelle(transaction.libelle);
        setMontant(String(transaction.montant));
        setType(transaction.type);
        setCategorie(transaction.categorie);
        setDate(transaction.date);
      })
      .catch(() => setErreur('Impossible de charger la transaction'));
  }, [id]);

  async function enregistrer() {
    const montantNombre = Number(montant.replace(',', '.'));

    if (!libelle.trim()) {
      setErreur('Le libellé est obligatoire');
      return;
    }
    if (!categorie.trim()) {
      setErreur('La catégorie est obligatoire');
      return;
    }
    if (!Number.isFinite(montantNombre) || montantNombre <= 0) {
      setErreur('Le montant doit être strictement positif');
      return;
    }
    if (Math.round(montantNombre * 100) !== montantNombre * 100) {
      setErreur('Le montant doit avoir au maximum deux décimales');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
      setErreur('La date doit être au format AAAA-MM-JJ');
      return;
    }

    const data = {
      libelle: libelle.trim(),
      montant: montantNombre,
      type,
      categorie: categorie.trim(),
      date,
    };

    try {
      setEnregistrement(true);
      setErreur('');
      if (id) {
        await updateTransaction(id, data);
      } else {
        await createTransaction(data);
      }
      router.back();
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Erreur lors de l’enregistrement');
    } finally {
      setEnregistrement(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titre}>
        {estModification ? 'Modifier la transaction' : 'Nouvelle transaction'}
      </Text>

      <Text style={styles.label}>Libellé</Text>
      <TextInput
        style={styles.input}
        value={libelle}
        onChangeText={setLibelle}
        placeholder="Courses"
      />

      <Text style={styles.label}>Montant (MAD)</Text>
      <TextInput
        style={styles.input}
        value={montant}
        onChangeText={setMontant}
        placeholder="200"
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Type</Text>
      <View style={styles.ligne}>
        <FilterButton
          label="Dépense"
          actif={type === 'depense'}
          onPress={() => setType('depense')}
        />
        <FilterButton
          label="Revenu"
          actif={type === 'revenu'}
          onPress={() => setType('revenu')}
        />
      </View>

      <Text style={styles.label}>Catégorie</Text>
      <TextInput
        style={styles.input}
        value={categorie}
        onChangeText={setCategorie}
        placeholder="Alimentation"
      />

      <Text style={styles.label}>Date (AAAA-MM-JJ)</Text>
      <TextInput
        style={styles.input}
        value={date}
        onChangeText={setDate}
        placeholder="2026-12-07"
      />

      {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}

      <Button
        title={enregistrement ? 'Enregistrement...' : 'Enregistrer'}
        onPress={enregistrer}
        disabled={enregistrement}
      />
      <Button title="Annuler" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12, backgroundColor: '#f5f5f5' },
  titre: { fontSize: 26, fontWeight: 'bold', marginBottom: 8 },
  label: { fontSize: 14, color: '#555', fontWeight: 'bold' },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  ligne: { flexDirection: 'row', gap: 8 },
  erreur: { color: 'red', fontWeight: 'bold' },
});