import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, formatMoney } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, syncCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        fullName: user.defaultAddress?.fullName || user.name || prev.fullName,
        phone: user.defaultAddress?.phone || prev.phone,
        street: user.defaultAddress?.street || prev.street,
        city: user.defaultAddress?.city || prev.city,
        state: user.defaultAddress?.state || prev.state,
        postalCode: user.defaultAddress?.postalCode || prev.postalCode,
        country: user.defaultAddress?.country || prev.country,
      }));
    }
  }, [user]);

  const shippingPrice = cart.subtotal >= 100 || cart.subtotal === 0 ? 0 : 9.99;
  const taxPrice = Number((cart.subtotal * 0.08).toFixed(2));
  const totalPrice = Number((cart.subtotal + shippingPrice + taxPrice).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        orderItems: cart.items.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
        })),
        shippingAddress: address,
        paymentMethod,
        clearCart: true,
      };

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      await syncCart();
      navigate(`/orders/${res.data.order._id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <main className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h2 style={{ marginTop: 0 }}>Your bag is empty</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Add items before proceeding to checkout.</p>
          <Link to="/" className="btn btn-primary">
            Return to Shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <h1 className="serif-title" style={{ fontSize: '2.5rem', marginTop: 0 }}>
        Checkout
      </h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="checkout-grid" onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section className="card">
            <h3 style={{ marginTop: 0 }}>Shipping Address</h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="text-input"
                  required
                  minLength={2}
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  className="text-input"
                  required
                  minLength={6}
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input
                className="text-input"
                required
                minLength={3}
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  className="text-input"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">State / Province</label>
                <input
                  className="text-input"
                  required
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
                  required
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input
                  className="text-input"
                  required
                  value={address.country}
                  onChange={(e) => setAddress({ ...address, country: e.target.value })}
                />
              </div>
            </div>
          </section>

          <section className="card">
            <h3 style={{ marginTop: 0 }}>Payment Method</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              {[
                { id: 'card', label: 'Credit / Debit Card' },
                { id: 'upi', label: 'Instant UPI' },
                { id: 'cod', label: 'Cash on Delivery' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`pill ${paymentMethod === option.id ? 'active' : ''}`}
                  style={{ borderRadius: 'var(--radius-sm)', padding: '0.85rem' }}
                  onClick={() => setPaymentMethod(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="card">
          <h3 style={{ marginTop: 0 }}>Order Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product._id}
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}
              >
                <span>
                  {product.name} × {quantity}
                </span>
                <strong>{formatMoney(lineTotal)}</strong>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: '0.9rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Subtotal</span>
              <span>{formatMoney(cart.subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Shipping</span>
              <span>{shippingPrice === 0 ? 'Free' : formatMoney(shippingPrice)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Tax (8%)</span>
              <span>{formatMoney(taxPrice)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '1px solid var(--border)',
                paddingTop: '0.75rem',
                fontSize: '1.15rem',
                fontWeight: 700,
              }}
            >
              <span>Total</span>
              <span>{formatMoney(totalPrice)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-accent"
            style={{ width: '100%', marginTop: '1.25rem' }}
            disabled={submitting}
          >
            {submitting ? 'Placing Order...' : `Place Order (${formatMoney(totalPrice)})`}
          </button>
        </aside>
      </form>
    </main>
  );
}
