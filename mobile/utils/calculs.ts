import { Transaction } from '../types/transaction';

export function filtrerParMois(
  transactions: Transaction[],
  mois: string
): Transaction[] {
  return transactions.filter((t) => t.date.startsWith(mois));
}

export function totalRevenus(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'revenu')
    .reduce((total, t) => total + t.montant, 0);
}

export function totalDepenses(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'depense')
    .reduce((total, t) => total + t.montant, 0);
}

export function calculerSolde(transactions: Transaction[]): number {
  return totalRevenus(transactions) - totalDepenses(transactions);
}

export function calculerBudgetRestant(
  budgetMensuel: number,
  transactions: Transaction[]
): number {
  return budgetMensuel - totalDepenses(transactions);
}

export function depensesParCategorie(
  transactions: Transaction[]
): { categorie: string; total: number }[] {
  const resultat: Record<string, number> = {};

  transactions
    .filter((t) => t.type === 'depense')
    .forEach((t) => {
      resultat[t.categorie] = (resultat[t.categorie] || 0) + t.montant;
    });

  return Object.entries(resultat).map(([categorie, total]) => ({
    categorie,
    total,
  }));
}