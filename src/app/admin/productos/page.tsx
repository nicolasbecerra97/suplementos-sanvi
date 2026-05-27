import { createSupabaseServer } from '@/lib/supabase-server'
import AdminShell from '../components/AdminShell'
import ProductosTable from './ProductosTable'
import Link from 'next/link'

export const metadata = { title: 'Productos | Admin Sanvi' }

export default async function AdminProductosPage() {
  const sb = await createSupabaseServer()

  const { data: productos } = await sb
    .from('productos')
    .select('*, categoria:categorias(nombre, slug), marca:marcas(nombre, slug), variantes:producto_variantes(sabor, stock)')
    .order('orden', { ascending: true })

  return (
    <AdminShell>
      <div className="adm-topbar">
        <div className="adm-topbar-title">Productos</div>
        <Link href="/admin/productos/nuevo" className="adm-btn adm-btn-primary adm-btn-sm">
          <i className="fa-solid fa-plus" />Nuevo producto
        </Link>
      </div>

      <div className="adm-body">
        <ProductosTable productos={productos ?? []} />
      </div>
    </AdminShell>
  )
}
