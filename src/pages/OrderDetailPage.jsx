import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { apiRequest, formatMoney } from '../api/client';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePayNow = async () => {
    setPaying(true);
    setError('');
    try {
      const res = await apiRequest(`/orders/${order._id}/pay`, { method: 'PUT' });
      setOrder(res.data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <main className="container page-section">
        <p style={{ color: 'var(--ink-muted)' }}>Loading receipt...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container page-section">
        <div className="alert alert-error">{error || 'Order not found'}</div>
        <Link to="/orders" className="btn btn-outline">
          Back to Orders
        </Link>
      </main>
    );
  }

  return (
    <main className="container page-section">
      <Link
        to="/orders"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--ink-muted)',
          marginBottom: '1.25rem',
        }}
      >
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
              <CheckCircle2 size={18} />
              <span style={{ fontWeight: 600 }}>Order Confirmed</span>
            </div>
            <h1 className="serif-title" style={{ margin: '0.25rem 0', fontSize: '2.2rem' }}>
              {order.orderNumber}
            </h1>
            <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              Placed on {new Date(order.createdAt).toLocaleString()}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className={`status-badge status-${order.status}`}>{order.status}</span>
            <span className={`status-badge ${order.isPaid ? 'status-delivered' : 'status-pending'}`}>
              {order.isPaid ? 'Paid' : 'Payment Pending'}
            </span>
          </div>
        </div>
      </div>

      <div className="checkout-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <section className="card">
            <h3 style={{ marginTop: 0 }}>Items</h3>
            {order.orderItems.map((item) => (
              <div
                key={item.product}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <img
                    src={item.image || '/products/headphones.svg'}
                    alt={item.name}
                    style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }}
                  />
                  <div>
                    <strong>{item.name}</strong>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      {formatMoney(item.price)} × {item.quantity}
                    </div>
                  </div>
                </div>
                <strong>{formatMoney(item.price * item.quantity)}</strong>
              </div>
            ))}
          </section>

          <section className="card">
            <h3 style={{ marginTop: 0 }}>Shipping Details</h3>
            <p style={{ margin: 0, lineHeight: 1.7 }}>
              <strong>{order.shippingAddress.fullName}</strong>
              <br />
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country} · {order.shippingAddress.phone}
            </p>
          </section>
        </div>

        <aside className="card">
          <h3 style={{ marginTop: 0 }}>Payment Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Method</span>
              <span style={{ textTransform: 'uppercase' }}>{order.paymentMethod}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Items</span>
              <span>{formatMoney(order.itemsPrice)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Shipping</span>
              <span>{order.shippingPrice === 0 ? 'Free' : formatMoney(order.shippingPrice)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Tax</span>
              <span>{formatMoney(order.taxPrice)}</span>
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
              <span>{formatMoney(order.totalPrice)}</span>
            </div>
          </div>

          {!order.isPaid && order.status !== 'cancelled' && (
            <button
              type="button"
              className="btn btn-accent"
              style={{ width: '100%', marginTop: '1.25rem' }}
              disabled={paying}
              onClick={handlePayNow}
            >
              {paying ? 'Processing...' : 'Complete Payment Now'}
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}
