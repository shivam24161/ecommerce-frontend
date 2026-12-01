import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    apiRequest(`/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.data.products);
        setCategories(res.data.categories);
        setPagination(res.data.pagination);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  return (
    <main className="container page-section">
      {!search && (
        <section className="hero">
          <div>
            <span className="hero-kicker">Curated Collection 2026</span>
            <h1>Thoughtful objects built for everyday rituals.</h1>
            <p>
              Discover precision audio, tactile desk hardware, heavyweight organic apparel, and
              artisan ceramics crafted to outlast seasons.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => updateParam('category', 'Electronics')}
              >
                Shop Electronics
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{
                  background: 'transparent',
                  color: '#FAF8F4',
                  borderColor: 'rgba(255,255,255,0.35)',
                }}
                onClick={() => updateParam('category', 'all')}
              >
                Browse All ({pagination.total})
              </button>
            </div>
          </div>

          <div className="hero-stats">
            <div className="hero-stat-card">
              <strong>Free $100+</strong>
              <span>Express tracked shipping</span>
            </div>
            <div className="hero-stat-card">
              <strong>30-Day</strong>
              <span>No-questions returns</span>
            </div>
            <div className="hero-stat-card">
              <strong>2-Year</strong>
              <span>Hardware warranty</span>
            </div>
            <div className="hero-stat-card">
              <strong>Verified</strong>
              <span>Secure JWT checkout</span>
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="toolbar">
          <div className="category-pills">
            <button
              type="button"
              className={`pill ${category === 'all' ? 'active' : ''}`}
              onClick={() => updateParam('category', 'all')}
            >
              All Goods
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill ${category === cat ? 'active' : ''}`}
                onClick={() => updateParam('category', cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="sort-controls">
            <SlidersHorizontal size={16} color="var(--ink-muted)" />
            <select
              className="select-input"
              style={{ width: 'auto' }}
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {search && (
          <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span>
              Showing results for <strong>"{search}"</strong> ({pagination.total})
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => updateParam('search', '')}
            >
              Clear search
            </button>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="product-grid">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="product-card"
                style={{ height: 380, background: 'var(--surface-alt)', opacity: 0.6 }}
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
            <h3 style={{ marginTop: 0 }}>No matching products found</h3>
            <p style={{ color: 'var(--ink-muted)' }}>
              Try clearing your search filter or switching to another category.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setSearchParams({})}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  marginTop: '2.5rem',
                }}
              >
                {Array.from({ length: pagination.pages }).map((_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      className={`pill ${p === pagination.page ? 'active' : ''}`}
                      onClick={() => updateParam('page', String(p))}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
