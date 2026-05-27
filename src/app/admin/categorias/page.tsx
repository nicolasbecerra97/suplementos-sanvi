import { createSupabaseServer } from '@/lib/supabase-server'
import AdminShell from '../components/AdminShell'
import CategoriasClient from './CategoriasClient'

export const metadata = { title: 'Categorías | Admin Sanvi' }

export default async function AdminCategoriasPage() {
  const sb = await createSupabaseServer()

  const { data: raw } = await sb
    .from('categorias')
    .select('*, productos(count)')
    .order('nombre')

  const categorias = (raw ?? []).map((c: any) => ({
    id: c.id,
    nombre: c.nombre,
    slug: c.slug,
    descripcion: c.descripcion,
    created_at: c.created_at,
    productoCount: c.productos?.[0]?.count ?? 0,
  }))

  return (
    <AdminShell>
      <div className="adm-topbar">
        <div className="adm-topbar-title">Categorías</div>
      </div>
      <div className="adm-body">
        <CategoriasClient categorias={categorias} />
      </div>
    </AdminShell>
  )
}
