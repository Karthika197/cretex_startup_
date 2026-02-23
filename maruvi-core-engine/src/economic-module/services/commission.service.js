const admin = require('firebase-admin');
const { db } = require('../../config/firebase');

function calculateCommission(baseAmount, commissionRate = 0.05) {
  const normalizedBase = Number.parseFloat(baseAmount);
  const normalizedRate = Number.parseFloat(commissionRate);

  if (!Number.isFinite(normalizedBase) || !Number.isFinite(normalizedRate)) {
    return 0;
  }

  return normalizedBase * normalizedRate;
}

async function recordCommission({
  cropName,
  loanAmount,
  commissionRate
}) {
  const commissionAmount = calculateCommission(loanAmount, commissionRate);

  const payload = {
    cropName,
    loanAmount,
    commissionRate,
    commissionAmount,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  };

  const docRef = await db.collection('commissionLedger').add(payload);
  const snapshot = await docRef.get();

  return {
    id: docRef.id,
    ...snapshot.data()
  };
}

async function getCommissionSummary() {
  const snapshot = await db.collection('commissionLedger').get();
  const ledger = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  }));
  const total = ledger.reduce((sum, item) => sum + Number(item.commissionAmount || 0), 0);

  return {
    totalTransactions: ledger.length,
    totalCommission: total,
    ledger
  };
}

module.exports = {
  calculateCommission,
  recordCommission,
  getCommissionSummary
};
