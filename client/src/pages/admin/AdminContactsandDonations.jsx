import { useEffect, useState } from 'react';
import api from '../../services/api';

const emptyContact = { serviceName: '', phoneNumber: '', whatsappNumber: '', description: '' };
const emptyDonation = { accountHolderName: '', bankName: '', accountNumber: '', ifscCode: '', upiId: '' };

export default function AdminContactsAndDonations() {
  const [tab, setTab] = useState('contacts');

  const [contacts, setContacts] = useState([]);
  const [contactForm, setContactForm] = useState(emptyContact);
  const [showContactForm, setShowContactForm] = useState(false);

  const [donationForm, setDonationForm] = useState(emptyDonation);
  const [qrFile, setQrFile] = useState(null);
  const [currentDonation, setCurrentDonation] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchContacts();
    fetchDonation();
  }, []);

  async function fetchContacts() {
    const res = await api.get('/emergency-contacts');
    setContacts(res.data);
  }

  async function fetchDonation() {
    const res = await api.get('/donations');
    setCurrentDonation(res.data);
  }

  function updateContactField(field, value) {
    setContactForm((prev) => ({ ...prev, [field]: value }));
  }
  function updateDonationField(field, value) {
    setDonationForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleAddContact(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/emergency-contacts', contactForm);
      setContactForm(emptyContact);
      setShowContactForm(false);
      fetchContacts();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteContact(id) {
    await api.delete(`/emergency-contacts/${id}`);
    fetchContacts();
  }

  async function handleSaveDonation(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(donationForm).forEach(([key, value]) => formData.append(key, value));
      if (qrFile) formData.append('qrCode', qrFile);

      await api.post('/donations', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDonationForm(emptyDonation);
      setQrFile(null);
      fetchDonation();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Contacts &amp; donations</h1>
      <p className="page-subtitle">Manage emergency contact numbers and donation payment details.</p>

      <div className="tab-bar">
        <button className={tab === 'contacts' ? 'active' : ''} onClick={() => setTab('contacts')}>
          Emergency contacts
        </button>
        <button className={tab === 'donations' ? 'active' : ''} onClick={() => setTab('donations')}>
          Donation details
        </button>
      </div>

      {tab === 'contacts' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => setShowContactForm((v) => !v)}>
              {showContactForm ? 'Cancel' : 'Add contact'}
            </button>
          </div>

          {showContactForm && (
            <div className="card" style={{ marginBottom: 16, maxWidth: 420 }}>
              <form onSubmit={handleAddContact}>
                <div className="field">
                  <label htmlFor="serviceName">Service name</label>
                  <input id="serviceName" required placeholder="e.g. Ambulance" value={contactForm.serviceName} onChange={(e) => updateContactField('serviceName', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="phoneNumber">Phone number</label>
                  <input id="phoneNumber" required value={contactForm.phoneNumber} onChange={(e) => updateContactField('phoneNumber', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="whatsappNumber">WhatsApp number</label>
                  <input id="whatsappNumber" value={contactForm.whatsappNumber} onChange={(e) => updateContactField('whatsappNumber', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="description">Description</label>
                  <input id="description" value={contactForm.description} onChange={(e) => updateContactField('description', e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Add contact'}
                </button>
              </form>
            </div>
          )}

          {contacts.length === 0 && <p className="empty-state">No emergency contacts added yet.</p>}

          {contacts.map((c) => (
            <div className="card" key={c._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{c.serviceName}</strong>
                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteContact(c._id)}>Delete</button>
              </div>
              <p style={{ fontSize: '0.9rem', margin: '6px 0 0' }}>Call: {c.phoneNumber}</p>
              {c.whatsappNumber && <p style={{ fontSize: '0.9rem', margin: '2px 0' }}>WhatsApp: {c.whatsappNumber}</p>}
              {c.description && <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '4px 0 0' }}>{c.description}</p>}
            </div>
          ))}
        </>
      )}

      {tab === 'donations' && (
        <>
          {currentDonation && (
            <div className="card" style={{ marginBottom: 16 }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: 0 }}>Currently live:</p>
              <strong>{currentDonation.bankName}</strong> &middot; {currentDonation.accountNumber}
            </div>
          )}

          <div className="card" style={{ maxWidth: 420 }}>
            <form onSubmit={handleSaveDonation}>
              <div className="field">
                <label htmlFor="accountHolderName">Account holder name</label>
                <input id="accountHolderName" required value={donationForm.accountHolderName} onChange={(e) => updateDonationField('accountHolderName', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="bankName">Bank name</label>
                <input id="bankName" required value={donationForm.bankName} onChange={(e) => updateDonationField('bankName', e.target.value)} />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="accountNumber">Account number</label>
                  <input id="accountNumber" required value={donationForm.accountNumber} onChange={(e) => updateDonationField('accountNumber', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="ifscCode">IFSC code</label>
                  <input id="ifscCode" required value={donationForm.ifscCode} onChange={(e) => updateDonationField('ifscCode', e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="upiId">UPI ID (optional)</label>
                <input id="upiId" value={donationForm.upiId} onChange={(e) => updateDonationField('upiId', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="qrCode">QR code image (optional)</label>
                <input id="qrCode" type="file" accept="image/*" onChange={(e) => setQrFile(e.target.files[0])} />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? 'Saving...' : 'Update donation details'}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}