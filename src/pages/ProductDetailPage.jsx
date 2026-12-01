import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShoppingBag, Star } from 'lucide-react';
import { apiRequest, formatMoney } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest(`/products/${idOrSlug}`)
      .then((res) => {
        if (active) setProduct(res.data.product);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug]);

  const handleAddToCart = async () => {
    setActionMsg('');
    try {
      await addItem(product, quantity);
      setActionMsg('Added to your bag.');
    } catch (err) {
      setActionMsg(err.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewLoading(true);
    try {
      const res = await apiRequest(`/products/${product._id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: Number(rating), comment }),
      });
      setProduct(res.data.product);
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-section">
        <p style={{ color: 'var(--ink-muted)' }}>Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Product not found'}</div>
        <Link to="/" className="btn btn-outline">
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <main className="container page-section">
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--ink-muted)',
          marginBottom: '1.5rem',
          fontSize: '0.9rem',
        }}
      >
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="detail-grid">
        <div
          className="card"
          style={{ padding: 0, overflow: 'hidden', background: 'var(--surface-alt)' }}
        >
          <img
            src={product.images?.[0] || '/products/headphones.svg'}
            alt={product.name}
            style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover' }}
          />
        </div>

        <div>
          <div className="product-meta" style={{ marginBottom: '0.5rem' }}>
            <span>
              {product.brand} · {product.category}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Star size={15} fill="#D99B26" stroke="#D99B26" />
              {Number(product.rating || 0).toFixed(1)} ({product.numReviews} reviews)
            </span>
          </div>

          <h1 className="serif-title" style={{ fontSize: '2.6rem', margin: '0 0 0.75rem', lineHeight: 1.1 }}>
            {product.name}
          </h1>

          <div className="product-price-row" style={{ marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 700 }}>{formatMoney(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="price-compare" style={{ fontSize: '1.1rem' }}>
                {formatMoney(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p style={{ color: 'var(--ink-muted)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
            {product.description}
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.4rem 0.85rem',
              borderRadius: 999,
              background: product.stock > 0 ? '#eef7f2' : '#fdf2f2',
              color: product.stock > 0 ? 'var(--success)' : 'var(--danger)',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '1.5rem',
            }}
          >
            <CheckCircle2 size={15} />
            {product.stock > 0 ? `In stock (${product.stock} available)` : 'Currently sold out'}
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="qty-control" style={{ height: 44 }}>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1, minWidth: 200, height: 44 }}
              disabled={product.stock === 0}
              onClick={handleAddToCart}
            >
              <ShoppingBag size={17} />
              {product.stock === 0 ? 'Sold Out' : 'Add to Bag'}
            </button>
          </div>

          {actionMsg && (
            <p style={{ marginTop: '0.75rem', fontSize: '0.88rem', color: 'var(--success)' }}>
              {actionMsg}
            </p>
          )}
        </div>
      </div>

      <section style={{ marginTop: '3.5rem' }}>
        <h2 className="serif-title" style={{ fontSize: '2rem', marginBottom: '1.25rem' }}>
          Customer Reviews ({product.reviews?.length || 0})
        </h2>

        <div className="checkout-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {!product.reviews || product.reviews.length === 0 ? (
              <div className="card" style={{ color: 'var(--ink-muted)' }}>
                No reviews yet. Be the first to share your thoughts on this piece.
              </div>
            ) : (
              product.reviews.map((rev) => (
                <div key={rev._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <strong>{rev.name}</strong>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Star size={14} fill="#D99B26" stroke="#D99B26" /> {rev.rating}/5
                    </span>
                  </div>
                  <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Write a Review</h3>
            {!isAuthenticated ? (
              <p style={{ color: 'var(--ink-muted)' }}>
                Please <Link to="/login" style={{ textDecoration: 'underline' }}>sign in</Link> to leave a review.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit}>
                {reviewError && <div className="alert alert-error">{reviewError}</div>}
                <div className="form-group">
                  <label className="form-label" htmlFor="review-rating">
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    className="select-input"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                  >
                    <option value="5">5 — Exceptional</option>
                    <option value="4">4 — Very Good</option>
                    <option value="3">3 — Solid</option>
                    <option value="2">2 — Fair</option>
                    <option value="1">1 — Poor</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="review-comment">
                    Comment
                  </label>
                  <textarea
                    id="review-comment"
                    className="textarea-input"
                    rows={3}
                    required
                    minLength={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What stood out about the build quality or fit?"
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={reviewLoading}>
                  {reviewLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
