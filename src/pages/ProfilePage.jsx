import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState('');
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAddress({
        fullName: user.defaultAddress?.fullName || user.name || '',
        phone: user.defaultAddress?.phone || '',
        street: user.defaultAddress?.street || '',
        city: user.defaultAddress?.city || '',
        state: user.defaultAddress?.state || '',
        postalCode: user.defaultAddress?.postalCode || '',
        country: user.defaultAddress?.country || 'United States',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const payload = { name };
      if (address.street && address.city && address.phone) {
        payload.defaultAddress = address;
      }
      await updateProfile(payload);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="container page-section" style={{ maxWidth: 680 }}>
      <h1 className="serif-title" style={{ fontSize: '2.4rem', marginTop: 0 }}>
        Account Profile
      </h1>

      <form className="card" onSubmit={handleSave}>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              className="text-input"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="text-input" value={user?.email || ''} disabled />
          </div>
        </div>

        <h3 style={{ marginTop: '1rem' }}>Default Shipping Address</h3>
        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Recipient Full Name</label>
            <input
              className="text-input"
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="text-input"
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Street</label>
          <input
            className="text-input"
            value={address.street}
            onChange={(e) => setAddress({ ...address, street: e.target.value })}
          />
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">City</label>
            <input
              className="text-input"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">State</label>
            <input
              className="text-input"
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Postal Code</label>
            <input
              className="text-input"
              value={address.postalCode}
              onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Country</label>
            <input
              className="text-input"
              value={address.country}
              onChange={(e) => setAddress({ ...address, country: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </main>
  );
}
