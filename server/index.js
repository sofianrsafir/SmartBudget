const ex = require('exp' + 'ress');
const cors = require('cors');

const app = ex();
app.use(cors());
app.use(ex.json());
let budget = { montantMensuel: 500 };

let transactions = [
  { id: '1', libelle: 'Bourse', montant: 800, type: 'revenu', categorie: 'Bourse', date: '2026-12-01' },
  { id: '2', libelle: 'Transport', montant: 100, type: 'depense', categorie: 'Transport', date: '2026-12-03' },
  { id: '3', libelle: 'Courses', montant: 150, type: 'depense', categorie: 'Alimentation', date: '2026-12-05' },
  { id: '4', libelle: 'Internet', montant: 50, type: 'depense', categorie: 'Services', date: '2026-12-06' },
  { id: '5', libelle: 'Café', montant: 50, type: 'depense', categorie: 'Loisirs', date: '2026-12-07' },
  { id: '6', libelle: 'Bourse', montant: 700, type: 'revenu', categorie: 'Bourse', date: '2026-11-01' },
  { id: '7', libelle: 'Transport', montant: 80, type: 'depense', categorie: 'Transport', date: '2026-11-04' },
  { id: '8', libelle: 'Courses', montant: 120, type: 'depense', categorie: 'Alimentation', date: '2026-11-08' },
];

function validerTransaction(data) {
  if (!data.libelle || !data.libelle.trim()) return 'Le libellé est obligatoire';
  if (!data.categorie || !data.categorie.trim()) return 'La catégorie est obligatoire';
  if (data.type !== 'revenu' && data.type !== 'depense') return 'Type invalide';
  if (typeof data.montant !== 'number' || !Number.isFinite(data.montant) || data.montant <= 0) {
    return 'Le montant doit être strictement positif';
  }
  if (Math.round(data.montant * 100) !== data.montant * 100) {
    return 'Le montant doit avoir au maximum deux décimales';
  }
  if (!data.date || Number.isNaN(Date.parse(data.date))) return 'Date invalide';
  return null;
}

app.get('/transactions', (req, res) => {
  res.json(transactions);
});

app.get('/transactions/:id', (req, res) => {
  const transaction = transactions.find((t) => t.id === req.params.id);
  if (!transaction) return res.status(404).json({ message: 'Transaction introuvable' });
  res.json(transaction);
});

app.post('/transactions', (req, res) => {
  const erreur = validerTransaction(req.body);
  if (erreur) return res.status(400).json({ message: erreur });

  const nouvelle = { id: Date.now().toString(), ...req.body };
  transactions.push(nouvelle);
  res.status(201).json(nouvelle);
});

app.put('/transactions/:id', (req, res) => {
  const index = transactions.findIndex((t) => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Transaction introuvable' });

  const erreur = validerTransaction(req.body);
  if (erreur) return res.status(400).json({ message: erreur });

  transactions[index] = { id: req.params.id, ...req.body };
  res.json(transactions[index]);
});

app.delete('/transactions/:id', (req, res) => {
  const index = transactions.findIndex((t) => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Transaction introuvable' });

  transactions.splice(index, 1);
  res.status(204).send();
});

app.get('/budget', (req, res) => {
  res.json(budget);
});

app.put('/budget', (req, res) => {
  const montant = req.body.montantMensuel;
  if (typeof montant !== 'number' || !Number.isFinite(montant) || montant <= 0) {
    return res.status(400).json({ message: 'Le budget doit être strictement positif' });
  }
  budget = { montantMensuel: montant };
  res.json(budget);
});

app.listen(3000, () => {
  console.log('Serveur SmartBudget démarré sur le port 3000');
});