import { createSupabaseServer } from '@/lib/supabase-server'
import AdminShell from '../../components/AdminShell'
import ProductoForm from './ProductoForm'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return { title: id === 'nuevo' ? 'Nuevo producto | Admin Sanvi' : 'Editar producto | Admin Sanvi' }
}

export default async function ProductoEditPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const sb = await createSupabaseServer()

  const [{ data: categorias }, { data: marcas }] = await Promise.all([
    sb.from('categorias').select('*').order('nombre'),
    sb.from('marcas').select('*').order('nombre'),
  ])

  if (id === 'nuevo') {
    return (
      <AdminShell>
        <div className="adm-topbar">
          <div className="adm-topbar-title">Nuevo producto</div>
        </div>
        <div className="adm-body">
          <div className="adm-breadcrumb">
            <Link href="/admin">Admin</Link>
            <span className="adm-breadcrumb-sep">/</span>
            <Link href="/admin/productos">Productos</Link>
            <span className="adm-breadcrumb-sep">/</span>
            <span>Nuevo</span>
          </div>
          <ProductoForm
            producto={null}
            variantes={[]}
            categorias={categorias ?? []}
            marcas={marcas ?? []}
          />
        </div>
      </AdminShell>
    )
  }

  const [{ data: producto }, { data: variantes }] = await Promise.all([
    sb.from('productos').select('*, categoria:categorias(*), marca:marcas(*)').eq('id', id).single(),
    sb.from('producto_variantes').select('*').eq('producto_id', id).order('sabor'),
  ])

  if (!producto) return notFound()

  return (
    <AdminShell>
      <div className="adm-topbar">
        <div className="adm-topbar-title">Editar producto</div>
      </div>
      <div className="adm-body">
        <div className="adm-breadcrumb">
          <Link href="/admin">Admin</Link>
          <span className="adm-breadcrumb-sep">/</span>
          <Link href="/admin/productos">Productos</Link>
          <span className="adm-breadcrumb-sep">/</span>
          <span>{producto.nombre}</span>
        </div>
        <ProductoForm
          producto={producto}
          variantes={variantes ?? []}
          categorias={categorias ?? []}
          marcas={marcas ?? []}
        />
      </div>
    </AdminShell>
  )
}
