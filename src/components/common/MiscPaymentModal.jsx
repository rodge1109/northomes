import React, { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { API_BASE_URL } from '../../utils/apiConfig';

const CATEGORIES = [
  'Food & Beverage',
  'Laundry',
  'Parking',
  'Function Hall / Venue',
  'Extra Amenities',
  'Miscellaneous',
  'Other',
];

const PAYMENT_METHODS = [
  'Cash',
  'GCash',
  'Maya',
  'Bank Transfer',
  'Credit Card',
  'Debit Card',
];

export default function MiscPaymentModal({ open, onClose }) {
  const [payerName, setPayerName] = useState('Walk-in Customer');
  const [category, setCategory] = useState('Miscellaneous');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [payments, setPayments] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/misc-payments`);
      const data = await res.json();
      if (data.success) setPayments(data.payments || []);
    } catch (e) {
      console.error('Failed to load non-room payments:', e);
    }
    setLoadingList(false);
  }, []);

  useEffect(() => {
    if (open) {
      setError('');
      setSuccessMsg('');
      fetchPayments();
    }
  }, [open, fetchPayments]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!num || isNaN(num) || num <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const cashierName = localStorage.getItem('adminUser') || 'Front Desk';
      const res = await fetch(`${API_BASE_URL}/api/misc-payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payer_name: payerName.trim() || 'Walk-in Customer',
          category,
          description: description.trim(),
          payment_method: paymentMethod,
          amount: num,
          reference: reference.trim(),
          cashier_name: cashierName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Recorded ₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2 })} (${paymentMethod}). It will appear on the Cashier Shift Report.`);
        setPayerName('Walk-in Customer');
        setDescription('');
        setAmount('');
        setReference('');
        fetchPayments();
      } else {
        setError(data.message || 'Failed to record payment.');
      }
    } catch (err) {
      setError('Network error — could not record payment.');
    }
    setSaving(false);
  };

  const handleVoid = async (id) => {
    const reason = window.prompt('Reason for voiding this receipt (optional):');
    if (reason === null) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/misc-payments/${id}/void`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (data.success) fetchPayments();
    } catch (err) {
      console.error('Void error:', err);
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden border border-black/10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#1E3932] text-white shrink-0">
          <div>
            <h3 className="text-[15px] font-bold tracking-tight m-0">Record Non-Room Cash / Payment</h3>
            <p className="text-[11px] text-white/75 m-0 mt-0.5">
              For walk-in sales, parking, laundry, function hall, or other cash received not tied to a room.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-lg leading-none transition-colors"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3 bg-[#f8f9fa] border border-black/8 rounded-xl p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/60 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-black/15 rounded-lg text-xs outline-none focus:border-[#00754A]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/60 mb-1">Payer / Customer Name</label>
                <input
                  type="text"
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  placeholder="e.g. Walk-in Customer or Juan Dela Cruz"
                  className="w-full px-3 py-2 bg-white border border-black/15 rounded-lg text-xs outline-none focus:border-[#00754A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-black/60 mb-1">Description / Particulars</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Bottled water, parking fee, extra towel, hall rental..."
                className="w-full px-3 py-2 bg-white border border-black/15 rounded-lg text-xs outline-none focus:border-[#00754A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/60 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-black/15 rounded-lg text-xs outline-none focus:border-[#00754A]"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/60 mb-1">Amount (₱) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-white border border-black/15 rounded-lg text-xs font-bold outline-none focus:border-[#00754A]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/60 mb-1">Reference / OR #</label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 bg-white border border-black/15 rounded-lg text-xs outline-none focus:border-[#00754A]"
                />
              </div>
            </div>

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-lg">{error}</div>
            )}
            {successMsg && (
              <div className="p-2.5 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold rounded-lg">{successMsg}</div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#00754A] hover:bg-[#006241] disabled:opacity-50 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
              >
                {saving ? 'Recording...' : 'Record Payment'}
              </button>
            </div>
          </form>

          {/* Recent Non-Room Receipts */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[11px] font-black uppercase tracking-wider text-black/60 m-0">
                Recent Non-Room Receipts ({payments.length})
              </h4>
              <button
                type="button"
                onClick={fetchPayments}
                className="text-[11px] font-semibold text-[#00754A] hover:underline"
              >
                Refresh
              </button>
            </div>

            {loadingList ? (
              <div className="text-center py-6 text-xs text-black/40">Loading receipts...</div>
            ) : payments.length === 0 ? (
              <div className="text-center py-6 text-xs text-black/40 border border-dashed border-black/10 rounded-xl">
                No non-room payments recorded yet.
              </div>
            ) : (
              <div className="border border-black/10 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead className="bg-black/[0.03] text-black/60 uppercase text-[10px]">
                    <tr>
                      <th className="px-3 py-2 font-bold">Date / Time</th>
                      <th className="px-3 py-2 font-bold">Payer / Details</th>
                      <th className="px-3 py-2 font-bold">Method</th>
                      <th className="px-3 py-2 font-bold text-right">Amount</th>
                      <th className="px-3 py-2 font-bold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {payments.map((p) => (
                      <tr key={p.id} className={p.voided ? 'opacity-45 line-through bg-red-50/40' : 'hover:bg-black/[0.02]'}>
                        <td className="px-3 py-2 whitespace-nowrap text-black/70">{p.posted_at}</td>
                        <td className="px-3 py-2">
                          <div className="font-bold text-black">{p.payer_name}</div>
                          <div className="text-[10px] text-black/60">
                            {p.category}{p.description ? ` — ${p.description}` : ''}{p.reference ? ` (Ref: ${p.reference})` : ''}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap font-medium">{p.payment_method}</td>
                        <td className="px-3 py-2 whitespace-nowrap text-right font-bold text-[#00754A]">
                          ₱{parseFloat(p.amount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-right">
                          {p.voided ? (
                            <span className="text-[10px] font-bold text-red-600 no-underline">VOID</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleVoid(p.id)}
                              className="text-[10px] font-bold text-red-600 hover:underline"
                            >
                              Void
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
