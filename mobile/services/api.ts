import { Budget, Transaction } from '../types/transaction';

const BASE_URL = 'http://192.168.1.59:3000';

async function traiterReponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || 'Erreur réseau');
  }
  return response.json();
}

export async function getTransactions(): Promise<Transaction[]> {
  const response = await fetch(`${BASE_URL}/transactions`);
  return traiterReponse<Transaction[]>(response);
}

export async function getTransaction(id: string): Promise<Transaction> {
  const response = await fetch(`${BASE_URL}/transactions/${id}`);
  return traiterReponse<Transaction>(response);
}

export async function createTransaction(
  data: Omit<Transaction, 'id'>
): Promise<Transaction> {
  const response = await fetch(`${BASE_URL}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return traiterReponse<Transaction>(response);
}

export async function updateTransaction(
  id: string,
  data: Omit<Transaction, 'id'>
): Promise<Transaction> {
  const response = await fetch(`${BASE_URL}/transactions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return traiterReponse<Transaction>(response);
}

export async function deleteTransaction(id: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/transactions/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Impossible de supprimer la transaction');
  }
}

export async function getBudget(): Promise<Budget> {
  const response = await fetch(`${BASE_URL}/budget`);
  return traiterReponse<Budget>(response);
}

export async function updateBudget(montantMensuel: number): Promise<Budget> {
  const response = await fetch(`${BASE_URL}/budget`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ montantMensuel }),
  });
  return traiterReponse<Budget>(response);
}