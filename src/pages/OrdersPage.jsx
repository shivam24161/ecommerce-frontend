import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, formatMoney } from '../api/client';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/orders/my')
      .then((res) => setOrders(res.data.orders))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container page-section">
      <h1 className="serif-title" style={{ fontSize: '2.5rem', marginTop: 0 }}>
        Your Orders
      </h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--ink-muted)' }}>Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3 style={{ marginTop: 0 }}>No orders placed yet</h3>
          <p style={{ color: 'var(--ink-muted)' }}>
            Once you complete a purchase, your order confirmation and tracking will appear here.
          </p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {orders.map((order) => (
            <div key={order._id} className="card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <strong style={{ fontSize: '1.05rem' }}>{order.orderNumber}</strong>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                    Placed {new Date(order.createdAt).toLocaleDateString()} ·{' '}
                    {order.orderItems.length} item(s)
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  <strong>{formatMoney(order.totalPrice)}</strong>
                  <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">
                    View Receipt
                  </Link>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {order.orderItems.map((item) => (
                  <div
                    key={item.product}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.45rem 0.7rem',
                      background: 'var(--surface-alt)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.86rem',
                    }}
                  >
                    <img
                      src={item.image || '/products/headphones.svg'}
                      alt={item.name}
                      style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover' }}
                    />
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
