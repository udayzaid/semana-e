import './index.css'

// Sin las variables de Supabase la aplicación no puede funcionar. En lugar de una
// página en blanco, se muestra qué falta (típico al desplegar en Vercel sin configurarlas).
const missing = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'].filter((key) => !import.meta.env[key])

if (missing.length > 0) {
  const root = document.getElementById('root')!
  root.innerHTML = `
    <div style="min-height:100vh;display:grid;place-items:center;padding:24px;font-family:system-ui,sans-serif;background:#f7f8f1;color:#1f2a14">
      <div style="max-width:520px;background:#fff;border:1px solid #dfe5d0;border-radius:16px;padding:28px">
        <h1 style="margin:0 0 8px;font-size:20px">Falta configurar VIDALID</h1>
        <p style="margin:0 0 12px;line-height:1.5">Esta versión se compiló sin las variables de Supabase:</p>
        <ul style="margin:0 0 12px;padding-left:20px;font-family:monospace">${missing.map((key) => `<li>${key}</li>`).join('')}</ul>
        <p style="margin:0;line-height:1.5;color:#55613f">En Vercel: <b>Settings → Environment Variables</b>, agrégalas para Production y Preview, y vuelve a desplegar (<b>Deployments → ⋯ → Redeploy</b>).</p>
      </div>
    </div>`
  console.error(`Faltan variables de entorno: ${missing.join(', ')}`)
} else {
  void import('./app/bootstrap')
}
