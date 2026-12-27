// Shown when a page has to be rebuilt while Shopify is down. The App Router's
// error.tsx cannot cover that case, and global styles are not loaded here.
export default function ServerError() {
  return (
    <div style={{ minHeight: '100vh', padding: '64px 24px', boxSizing: 'border-box', background: '#FFFFFF', color: '#111111', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      <p style={{ margin: 0, fontSize: 32, fontWeight: 900 }}>OBR8</p>
      <h1 style={{ margin: '64px 0 16px', fontSize: 'clamp(40px, 8vw, 96px)', lineHeight: 1, textTransform: 'uppercase' }}>We could not load this page</h1>
      <p style={{ margin: '0 0 32px', fontSize: 18 }}>The store did not respond. Your bag is safe.</p>
      <a href="" style={{ display: 'inline-block', padding: '20px 32px', borderRadius: 2, background: '#111111', color: '#FFFFFF', fontWeight: 600, textTransform: 'uppercase', textDecoration: 'none' }}>Try again</a>
    </div>
  );
}
