import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Donate() {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/donations')
      .then((res) => setDetails(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="empty-state">Loading donation details...</p>;
  if (!details) return <p className="empty-state">Donation details haven't been set up yet.</p>;

  return (
    <div>
      <h1 className="page-title">Donate</h1>
      <p className="page-subtitle">Your contribution directly supports relief operations.</p>

      <div className="card" style={{ maxWidth: 420 }}>
        <table className="data-table">
          <tbody>
            <tr><td>Account holder</td><td>{details.accountHolderName}</td></tr>
            <tr><td>Bank</td><td>{details.bankName}</td></tr>
            <tr><td>Account number</td><td>{details.accountNumber}</td></tr>
            <tr><td>IFSC code</td><td>{details.ifscCode}</td></tr>
            {details.upiId && <tr><td>UPI ID</td><td>{details.upiId}</td></tr>}
          </tbody>
        </table>

        {details.qrCodeImage && (
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <img
              src={`${import.meta.env.VITE_SOCKET_URL}${details.qrCodeImage}`}
              alt="Donation QR code"
              style={{ maxWidth: 220, borderRadius: 6 }}
            />
          </div>
        )}
      </div>
    </div>
  );
}