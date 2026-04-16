import { useEffect, useMemo, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || '';

function formatDate(date) {
  return new Date(date).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
}

export default function App() {
  const [page, setPage] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [contactEnabled, setContactEnabled] = useState(false);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', message: '' });

  useEffect(() => {
    loadConfig();
    loadPosts();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  async function loadConfig() {
    try {
      const res = await fetch(`${API_BASE}/api/public/config`);
      if (!res.ok) throw new Error('No se pudo cargar configuración');
      const data = await res.json();
      setWhatsAppUrl(data.whatsappEnabled ? data.whatsappUrl : '');
      setContactEnabled(!!data.contactEnabled);
    } catch {
      setWhatsAppUrl('');
      setContactEnabled(false);
    }
  }

  async function loadPosts() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/posts`);
      if (!res.ok) throw new Error('Error al cargar publicaciones');
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message || 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

  const homePosts = useMemo(() => posts.slice(0, 4), [posts]);
  const isFormValid = useMemo(() => {
    return form.firstName.trim() && form.email.trim() && form.message.trim();
  }, [form]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!contactEnabled || !isFormValid || sending) return;

    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo enviar la consulta');
      setToast('Consulta enviada ✦');
      setForm({ firstName: '', lastName: '', email: '', message: '' });
    } catch (err) {
      setToast(err.message || 'No se pudo enviar la consulta');
    } finally {
      setSending(false);
    }
  }

  function openPost(post) {
    setSelectedPost(post);
    setPostModalOpen(true);
  }

  function navigate(next) {
    setPage(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app-root">
      <div className="stars-bg" />

      <nav className="main-nav">
        <button className="nav-logo" onClick={() => navigate('home')}>✦ TEMPLO DE LA EMPERATRIZ</button>
        <button className="hamburger" onClick={() => setMenuOpen((v) => !v)} aria-label="menu">
          <span />
          <span />
          <span />
        </button>
        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <li><button onClick={() => navigate('home')}>INICIO</button></li>
          <li><button onClick={() => navigate('about')}>SOBRE MI</button></li>
          <li><button onClick={() => navigate('blog')}>MI BLOG</button></li>
          <li>
            <a className={`nav-cta ${!whatsAppUrl ? 'is-disabled' : ''}`} href={whatsAppUrl || '#'} target={whatsAppUrl ? '_blank' : undefined} rel="noopener noreferrer">
              CONTACTAME
            </a>
          </li>
        </ul>
      </nav>

      {page === 'home' && (
        <>
          <section className="hero">
            <div className="hero-ornament">✦ PORTAL MISTICO ✦</div>
            <h1>TEMPLO DE LA EMPERATRIZ</h1>
            <p className="hero-sub">Un portal espiritual creado para acompanar tu proceso hacia la claridad interior y la reconexion con tu energia.</p>
            <a className={`hero-cta ${!whatsAppUrl ? 'is-disabled' : ''}`} href={whatsAppUrl || '#'} target={whatsAppUrl ? '_blank' : undefined} rel="noopener noreferrer">CONTACTAME</a>
          </section>

          <div className="divider" />

          <section className="about-preview container">
            <div>
              <p className="section-label">✦ SOBRE LA EMPERATRIZ</p>
              <h2 className="section-title">Bienvenidos al Santuario</h2>
              <p className="lead-quote">"Bienvenidos a un santuario donde la intuicion y lo sagrado se encuentran."</p>
              <p className="section-text">Este templo nace como un refugio para tu alma. A traves del tarot, los rituales y la videncia, abrimos un espacio seguro donde puedas escuchar tus propias respuestas.</p>
              <button className="hero-cta small" onClick={() => navigate('about')}>DESCUBRIR MAS</button>
            </div>
            <div className="moon-art">🌙</div>
          </section>

          <div className="divider" />

          <section className="container blog-section">
            <p className="section-label">✦ SABIDURIA IMPERIAL</p>
            <h2 className="section-title center">Ultimas Publicaciones</h2>
            <p className="section-lead">Mensajes del universo para iluminar tu sendero</p>
            {loading && <div className="empty">Cargando publicaciones...</div>}
            {error && <div className="empty error">{error}</div>}
            {!loading && !error && (
              <div className="blog-grid">
                {homePosts.map((post) => (
                  <article key={post.id} className="post-card" onClick={() => openPost(post)}>
                    <div className="post-media">
                      {post.cover_image ? <img src={post.cover_image} alt={post.title} loading="lazy" /> : <div className="placeholder">✦</div>}
                    </div>
                    <div className="post-body">
                      <div className="post-date">{formatDate(post.created_at)}</div>
                      <h3 className="post-title">{post.title}</h3>
                      <p className="post-excerpt">{post.excerpt || ''}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="center-block"><button className="hero-cta small" onClick={() => navigate('blog')}>EXPLORAR SABIDURIA</button></div>
          </section>

          <div className="divider" />

          <section className="container contact-section" id="contacto">
            <p className="section-label">✦ ESTABLECE EL VINCULO</p>
            <h2 className="section-title center">Escribime</h2>
            <p className="section-lead">Comparte tus preguntas y permite que la sabiduria del tarot ilumine tu sendero mistico.</p>
            {!contactEnabled && <p className="muted center">Formulario temporalmente deshabilitado hasta configurar SMTP.</p>}
            <form className={`contact-form ${!contactEnabled ? 'is-disabled' : ''}`} onSubmit={handleSubmit}>
              <div className="form-row">
                <input type="text" placeholder="Tu nombre" value={form.firstName} onChange={(e) => setForm((s) => ({ ...s, firstName: e.target.value }))} disabled={!contactEnabled} required />
                <input type="text" placeholder="Tu apellido" value={form.lastName} onChange={(e) => setForm((s) => ({ ...s, lastName: e.target.value }))} disabled={!contactEnabled} />
              </div>
              <input type="email" placeholder="tu@email.com" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} disabled={!contactEnabled} required />
              <textarea placeholder="Comparte tu consulta..." value={form.message} onChange={(e) => setForm((s) => ({ ...s, message: e.target.value }))} disabled={!contactEnabled} required />
              <button type="submit" className="hero-cta small" disabled={!contactEnabled || !isFormValid || sending}>{sending ? 'ENVIANDO...' : 'ENVIAR MENSAJE'}</button>
            </form>
          </section>
        </>
      )}

      {page === 'blog' && (
        <section className="container blog-page">
          <p className="section-label">✦ SABIDURIA IMPERIAL</p>
          <h1 className="section-title center">Blog Mistico</h1>
          <p className="section-lead">Mensajes, rituales y sabiduria para iluminar tu sendero espiritual</p>
          {loading && <div className="empty">Cargando publicaciones...</div>}
          {error && <div className="empty error">{error}</div>}
          {!loading && !error && (
            <div className="blog-grid">
              {posts.map((post) => (
                <article key={post.id} className="post-card" onClick={() => openPost(post)}>
                  <div className="post-media">
                    {post.cover_image ? <img src={post.cover_image} alt={post.title} loading="lazy" /> : <div className="placeholder">✦</div>}
                  </div>
                  <div className="post-body">
                    <div className="post-date">{formatDate(post.created_at)}</div>
                    <h3 className="post-title">{post.title}</h3>
                    <p className="post-excerpt">{post.excerpt || ''}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {page === 'about' && (
        <section className="container about-page">
          <p className="section-label">✦ SOBRE MI</p>
          <h1 className="section-title">La Emperatriz</h1>
          <p className="lead-quote">"Mi mision es guiarte a traves del tarot y rituales sagrados para que reconectes con tu poder interior."</p>
          <p className="section-text">Bienvenido a un espacio sagrado donde lo terrenal se encuentra con lo divino. Cada lectura y cada ritual es un acto de amor y conexion con las fuerzas del universo.</p>
        </section>
      )}

      <footer className="footer container">
        <div>
          <div className="footer-logo">✦ TEMPLO DE LA EMPERATRIZ</div>
          <p className="footer-text">Un portal espiritual creado para acompanar tu proceso. Tarot, rituales y videncia sagrada.</p>
        </div>
        <div>
          <h4>NAVEGACION</h4>
          <button onClick={() => navigate('home')}>Inicio</button>
          <button onClick={() => navigate('about')}>Sobre Mi</button>
          <button onClick={() => navigate('blog')}>Blog</button>
        </div>
        <div>
          <h4>CONTACTO</h4>
          <a className={`${!whatsAppUrl ? 'is-disabled' : ''}`} href={whatsAppUrl || '#'} target={whatsAppUrl ? '_blank' : undefined} rel="noopener noreferrer">WhatsApp</a>
          <button onClick={() => navigate('home')}>Formulario</button>
        </div>
      </footer>

      {postModalOpen && selectedPost && (
        <div className="modal-overlay" onClick={() => setPostModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setPostModalOpen(false)}>✕</button>
            <div className="modal-header">
              {selectedPost.cover_image ? <img src={selectedPost.cover_image} alt={selectedPost.title} /> : null}
              <h2>{selectedPost.title}</h2>
              <p>{formatDate(selectedPost.created_at)}</p>
            </div>
            <div className="modal-body" dangerouslySetInnerHTML={{ __html: selectedPost.content || selectedPost.excerpt || '' }} />
          </div>
        </div>
      )}

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </div>
  );
}
