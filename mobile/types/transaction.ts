export type TransactionType = 'revenu' | 'depense';
export interface Transaction {
  id: string;
  libelle: string;
  montant: number;
  type: TransactionType;
  categorie: string;
  date: string;
}
export interface Budget {
  montantMensuel: number;
}