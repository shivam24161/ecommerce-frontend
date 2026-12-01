import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { formatMoney } from '../api/client';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const shippingPrice = cart.subtotal >= 100 || cart.subtotal === 0 ? 0 : 9.99;
  const taxPrice = Number((cart.subtotal * 0.08).toFixed(2));
  const totalPrice = Number((cart.subtotal + shippingPrice + taxPrice).toFixed(2));

  return (
    <main className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.5rem' }}>
        <h1 className="serif-title" style={{ fontSize: '2.5rem', margin: 0 }}>
          Shopping Bag ({cart.itemCount})
        </h1>
        {cart.items.length > 0 && (
          <button type="button" className="btn btn-outline btn-sm" onClick={clearCart}>
            Clear Bag
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>Your bag is empty</h3>
          <p style={{ color: 'var(--ink-muted)' }}>
            Browse our catalog and add essentials to get started.
          </p>
          <Link to="/" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <div className="card" style={{ padding: '0 1.5rem' }}>
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product._id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '88px 1fr auto',
                  gap: '1.1rem',
                  alignItems: 'center',
                  padding: '1.25rem 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <img
                  src={product.images?.[0] || '/products/headphones.svg'}
                  alt={product.name}
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 12,
                    objectFit: 'cover',
                    background: 'var(--surface-alt)',
                  }}
                />
                <div>
                  <Link to={`/product/${product.slug}`} style={{ fontWeight: 600, fontSize: '1.05rem' }}>
                    {product.name}
                  </Link>
                  <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', margin: '0.2rem 0 0.6rem' }}>
                    {product.brand} · {formatMoney(product.price)}
                  </div>
                  <div className="qty-control">
                    <button type="button" onClick={() => updateQuantity(product._id, quantity - 1)}>
                      -
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product._id, quantity + 1)}
                      disabled={quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '0.5rem' }}>
                    {formatMoney(lineTotal)}
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeItem(product._id)}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="card">
            <h3 style={{ marginTop: 0 }}>Order Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-muted)' }}>Items Subtotal</span>
                <span>{formatMoney(cart.subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-muted)' }}>Shipping</span>
                <span>{shippingPrice === 0 ? 'Free' : formatMoney(shippingPrice)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-muted)' }}>Estimated Tax (8%)</span>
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
                <span>Estimated Total</span>
                <span>{formatMoney(totalPrice)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-accent"
              style={{ width: '100%' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
