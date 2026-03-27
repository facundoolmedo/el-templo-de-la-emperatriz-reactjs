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
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [contactEnabled, setContactEnabled] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', message: '' });

  useEffect(() => {
    loadConfig();
    loadPosts();
  }, []);

  async function loadConfig() {
    try {
      const res = await fetch(`${API_BASE}/api/public/config`);
      if (!res.ok) throw new Error('No se pudo cargar la configuración pública');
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
      const res = await fetch(`${API_BASE}/api/posts?limit=6`);
      if (!res.ok) throw new Error('Error al cargar publicaciones');
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message || 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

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
      alert('Consulta enviada correctamente');
      setForm({ firstName: '', lastName: '', email: '', message: '' });
    } catch (err) {
      alert(err.message || 'No se pudo enviar la consulta');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <p className="eyebrow">EL TEMPLO DE LA EMPERATRIZ</p>
        <h1>Portal espiritual y blog místico</h1>
        <p className="lead">Frontend migrado a React para deploy en Vercel con API serverless.</p>
        <div className="hero-actions">
          <a
            className={`btn ${!whatsAppUrl ? 'disabled' : ''}`}
            href={whatsAppUrl || '#'}
            target={whatsAppUrl ? '_blank' : undefined}
            rel="noopener noreferrer"
            aria-disabled={!whatsAppUrl}
          >
            Contactame por WhatsApp
          </a>
          <a className="btn ghost" href="#contacto">Escribirme</a>
        </div>
      </header>

      <main className="content">
        <section>
          <h2>Ultimas publicaciones</h2>
          {loading && <p>Cargando publicaciones...</p>}
          {error && <p className="error">{error}</p>}
          {!loading && !error && (
            <div className="grid">
              {posts.map((post) => (
                <article className="card" key={post.id}>
                  {post.cover_image ? <img src={post.cover_image} alt={post.title} /> : <div className="placeholder">✦</div>}
                  <div className="card-body">
                    <p className="date">{formatDate(post.created_at)}</p>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt || 'Sin extracto'}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="contacto">
          <h2>Formulario de contacto</h2>
          {!contactEnabled && <p className="muted">Formulario temporalmente deshabilitado hasta configurar SMTP.</p>}
          <form className={`contact ${!contactEnabled ? 'disabled' : ''}`} onSubmit={handleSubmit}>
            <input type="text" placeholder="Nombre" value={form.firstName} onChange={(e) => setForm((s) => ({ ...s, firstName: e.target.value }))} disabled={!contactEnabled} required />
            <input type="text" placeholder="Apellido" value={form.lastName} onChange={(e) => setForm((s) => ({ ...s, lastName: e.target.value }))} disabled={!contactEnabled} />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} disabled={!contactEnabled} required />
            <textarea placeholder="Mensaje" value={form.message} onChange={(e) => setForm((s) => ({ ...s, message: e.target.value }))} disabled={!contactEnabled} required />
            <button type="submit" className="btn" disabled={!contactEnabled || !isFormValid || sending}>{sending ? 'Enviando...' : 'Enviar mensaje'}</button>
          </form>
        </section>
      </main>
    </div>
  );
}
