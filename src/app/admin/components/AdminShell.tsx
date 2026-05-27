'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createSupabaseBrowser } from '@/lib/supabase-browser'

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  // Restore cursor and hide public-site overlays while in admin
  useEffect(() => {
    document.body.style.cursor = 'auto'
    const cr = document.getElementById('cr')
    const cf = document.getElementById('cf')
    if (cr) cr.style.display = 'none'
    if (cf) cf.style.display = 'none'
    return () => {
      document.body.style.cursor = 'none'
      if (cr) cr.style.display = ''
      if (cf) cf.style.display = ''
    }
  }, [])

  const isActive = (path: string) =>
    path === '/admin'
      ? pathname === '/admin'
      : pathname.startsWith(path)

  const handleLogout = async () => {
    const sb = createSupabaseBrowser()
    await sb.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <div className="adm-page">
      {/* Use <div> NOT <nav> — globals.css has nav { position:fixed } which would break this */}
      <aside className="adm-sidebar">
        <div className="adm-logo">
          <div className="adm-logo-icon">S</div>
          <div>
            <div className="adm-logo-text">SANVI</div>
            <div className="adm-logo-sub">Panel Admin</div>
          </div>
        </div>

        <div className="adm-nav">
          <div className="adm-nav-section">General</div>
          <Link href="/admin" className={`adm-nav-link${isActive('/admin') ? ' active' : ''}`}>
            <i className="fa-solid fa-chart-line" />Dashboard
          </Link>

          <div className="adm-nav-section">Catálogo</div>
          <Link href="/admin/productos" className={`adm-nav-link${isActive('/admin/productos') ? ' active' : ''}`}>
            <i className="fa-solid fa-boxes-stacked" />Productos
          </Link>
          <Link href="/admin/categorias" className={`adm-nav-link${isActive('/admin/categorias') ? ' active' : ''}`}>
            <i className="fa-solid fa-tags" />Categorías
          </Link>

          <div className="adm-nav-section">Ventas</div>
          <Link href="/admin/pedidos" className={`adm-nav-link${isActive('/admin/pedidos') ? ' active' : ''}`}>
            <i className="fa-solid fa-bag-shopping" />Pedidos
          </Link>
        </div>

        <div className="adm-nav-footer">
          <Link href="/" className="adm-nav-link" target="_blank" rel="noopener noreferrer">
            <i className="fa-solid fa-arrow-up-right-from-square" />Ver sitio
          </Link>
          <button className="adm-nav-link" onClick={handleLogout} style={{ color: '#f87171' }}>
            <i className="fa-solid fa-right-from-bracket" />Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="adm-main">
        {children}
      </main>
    </div>
  )
}
