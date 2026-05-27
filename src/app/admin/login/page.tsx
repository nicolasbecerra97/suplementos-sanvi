'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowser } from '@/lib/supabase-browser'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const sb = createSupabaseBrowser()
    const { error } = await sb.auth.signInWithPassword({ email, password })

    if (error) {
      setError('Email o contraseña incorrectos.')
      setLoading(false)
      return
    }

    router.push('/admin')
    router.refresh()
  }

  return (
    <div className="adm-login">
      <div className="adm-login-card">
        <div className="adm-login-logo">
          SANVI <span>ADMIN</span>
        </div>
        <div className="adm-login-title">Iniciar sesión</div>
        <div className="adm-login-sub">Panel de administración</div>

        {error && (
          <div className="adm-alert adm-alert-error">
            <i className="fa-solid fa-circle-exclamation" />{error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div className="adm-form-group">
            <label className="adm-label">Email</label>
            <input
              type="email"
              className="adm-input"
              placeholder="admin@sanvi.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Contraseña</label>
            <input
              type="password"
              className="adm-input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn-primary"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: '.25rem' }}
          >
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin" />Ingresando...</>
              : <><i className="fa-solid fa-right-to-bracket" />Ingresar</>
            }
          </button>
        </form>
      </div>
    </div>
  )
}
