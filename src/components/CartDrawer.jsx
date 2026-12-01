import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { formatMoney } from '../api/client';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const freeShippingThreshold = 100;
  const remaining = Math.max(0, freeShippingThreshold - cart.subtotal);
  const progress = Math.min(100, (cart.subtotal / freeShippingThreshold) * 100);

  return (
    <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={18} />
            <strong>Your Bag ({cart.itemCount})</strong>
          </div>
          <button
            type="button"
            className="nav-pill"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close bag"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
              {remaining === 0
                ? 'Unlocked complimentary express shipping.'
                : `Add ${formatMoney(remaining)} more for free shipping.`}
            </div>
            <div style={{ height: 6, background: 'var(--surface-alt)', borderRadius: 999 }}>
              <div
                style={{
                  height: '100%',
                  width: `${progress}%`,
                  background: remaining === 0 ? 'var(--success)' : 'var(--accent)',
                  borderRadius: 999,
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
          </div>

          {cart.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--ink-muted)' }}>
              <p>Your bag is currently empty.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setDrawerOpen(false)}
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {cart.items.map(({ product, quantity, lineTotal }) => (
                <div
                  key={product._id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '72px 1fr',
                    gap: '0.9rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <img
                    src={product.images?.[0] || '/products/headphones.svg'}
                    alt={product.name}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 10,
                      objectFit: 'cover',
                      background: 'var(--surface-alt)',
                    }}
                  />
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        style={{ fontWeight: 600, fontSize: '0.92rem' }}
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(product._id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--ink-muted)',
                        }}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', margin: '0.2rem 0 0.5rem' }}>
                      {formatMoney(product.price)} each
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product._id, quantity - 1)}
                        >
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
                      <strong>{formatMoney(lineTotal)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Subtotal</span>
              <strong style={{ fontSize: '1.1rem' }}>{formatMoney(cart.subtotal)}</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/cart');
                }}
              >
                View Cart
              </button>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/checkout');
                }}
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
