import Link from 'next/link'
import { createSupabaseServer } from '@/lib/supabase-server'
import AdminShell from './components/AdminShell'

export const metadata = { title: 'Dashboard | Admin Sanvi' }

export default async function AdminPage() {
  const sb = await createSupabaseServer()

  const [
    { count: totalProductos },
    { data: variantesData },
    { data: productosConVariantes },
    { count: totalCategorias },
  ] = await Promise.all([
    sb.from('productos').select('*', { count: 'exact', head: true }).eq('activo', true),
    sb.from('producto_variantes').select('stock').eq('activo', true),
    sb.from('productos').select('id, stock, variantes:producto_variantes(stock)').eq('activo', true),
    sb.from('categorias').select('*', { count: 'exact', head: true }),
  ])

  // Stock total: suma de todas las variantes activas
  const totalStock = variantesData?.reduce((s, v) => s + (v.stock ?? 0), 0) ?? 0

  // Sin stock: productos cuya suma de variantes es 0 (o stock base 0 si no tienen variantes)
  const sinStock = (productosConVariantes ?? []).filter(p => {
    const vars = (p.variantes as { stock: number }[] | null) ?? []
    if (vars.length === 0) return (p.stock ?? 0) === 0
    return vars.reduce((s, v) => s + (v.stock ?? 0), 0) === 0
  }).length

  const { data: { user } } = await sb.auth.getUser()

  return (
    <AdminShell>
      <div className="adm-topbar">
        <div className="adm-topbar-title">Dashboard</div>
        <div className="adm-topbar-user">
          <i className="fa-solid fa-circle-user" />
          {user?.email}
        </div>
      </div>

      <div className="adm-body">
        {/* Stats */}
        <div className="adm-stats">
          <div className="adm-stat accent">
            <div className="adm-stat-icon">📦</div>
            <div className="adm-stat-label">Productos activos</div>
            <div className="adm-stat-value">{totalProductos ?? 0}</div>
          </div>
          <div className="adm-stat">
            <div className="adm-stat-icon">🏪</div>
            <div className="adm-stat-label">Stock total</div>
            <div className="adm-stat-value">{totalStock}</div>
          </div>
          <div className={`adm-stat${sinStock > 0 ? ' danger' : ''}`}>
            <div className="adm-stat-icon">⚠️</div>
            <div className="adm-stat-label">Sin stock</div>
            <div className="adm-stat-value">{sinStock}</div>
          </div>
          <div className="adm-stat">
            <div className="adm-stat-icon">🏷️</div>
            <div className="adm-stat-label">Categorías</div>
            <div className="adm-stat-value">{totalCategorias ?? 0}</div>
          </div>
        </div>

        {/* Quick links */}
        <div className="adm-section-title" style={{ marginBottom: '1rem' }}>
          Accesos rápidos
        </div>
        <div className="adm-quick">
          <Link href="/admin/productos" className="adm-quick-card">
            <div className="adm-quick-icon">📦</div>
            <div className="adm-quick-label">PRODUCTOS</div>
            <div className="adm-quick-desc">Ver y editar catálogo completo</div>
          </Link>
          <Link href="/admin/productos/nuevo" className="adm-quick-card">
            <div className="adm-quick-icon">➕</div>
            <div className="adm-quick-label">NUEVO PRODUCTO</div>
            <div className="adm-quick-desc">Agregar al catálogo</div>
          </Link>
          <Link href="/admin/categorias" className="adm-quick-card">
            <div className="adm-quick-icon">🏷️</div>
            <div className="adm-quick-label">CATEGORÍAS</div>
            <div className="adm-quick-desc">Gestionar categorías</div>
          </Link>
          <Link href="/admin/pedidos" className="adm-quick-card">
            <div className="adm-quick-icon">🛒</div>
            <div className="adm-quick-label">PEDIDOS</div>
            <div className="adm-quick-desc">Ver pedidos recibidos</div>
          </Link>
        </div>
      </div>
    </AdminShell>
  )
}
