import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Star } from 'lucide-react';
import { formatMoney } from '../api/client';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    setAdding(true);
    try {
      await addItem(product, 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-media">
        <img
          src={product.images?.[0] || '/products/headphones.svg'}
          alt={product.name}
          loading="lazy"
        />
        {product.stock === 0 ? (
          <span className="badge-float">Sold Out</span>
        ) : hasDiscount ? (
          <span className="badge-float badge-sale">
            Save {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}%
          </span>
        ) : product.featured ? (
          <span className="badge-float">Featured</span>
        ) : null}
      </Link>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Star size={13} fill="#D99B26" stroke="#D99B26" />
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="product-title">{product.name}</h3>
        </Link>

        <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{product.brand}</div>

        <div className="product-price-row">
          <span className="price-current">{formatMoney(product.price)}</span>
          {hasDiscount && (
            <span className="price-compare">{formatMoney(product.compareAtPrice)}</span>
          )}
        </div>

        {error && <div style={{ fontSize: '0.78rem', color: 'var(--danger)' }}>{error}</div>}

        <button
          type="button"
          className="btn btn-outline btn-sm"
          style={{ marginTop: '0.5rem', width: '100%' }}
          disabled={product.stock === 0 || adding}
          onClick={handleAdd}
        >
          <Plus size={15} />
          {product.stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Bag'}
        </button>
      </div>
    </article>
  );
}
