import { getProductoById, getProductosPorCategoria, getVariantesByProductoId, getComboItems } from '@/lib/productos'
import ProductoDetalle from './ProductoDetalle'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { ComboItem, ProductoVariante } from '@/types/database'

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  try {
    const { id } = await params
    const producto = await getProductoById(id)
    return { title: `${producto.nombre} | Suplementos Sanvi` }
  } catch {
    return { title: 'Producto | Suplementos Sanvi' }
  }
}

export default async function ProductoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  try {
    const producto = await getProductoById(id)

    const esCombo = producto.categoria?.slug === 'combos'

    const [relacionados, variantes, comboItems] = await Promise.allSettled([
      producto.categoria?.slug
        ? getProductosPorCategoria(producto.categoria.slug).then(list =>
            list.filter(p => p.id !== id).slice(0, 4)
          )
        : Promise.resolve([]),
      getVariantesByProductoId(id),
      esCombo ? getComboItems(id) : Promise.resolve([]),
    ])

    console.log(`[ProductoPage] id=${id}`)
    console.log(`[ProductoPage] variantes status=${variantes.status}`)
    if (variantes.status === 'fulfilled') {
      console.log(`[ProductoPage] variantes (${variantes.value.length}):`, JSON.stringify(variantes.value, null, 2))
    } else {
      console.error(`[ProductoPage] variantes REJECTED:`, variantes.reason)
    }
    console.log(`[ProductoPage] producto fields:`, {
      beneficios: producto.beneficios,
      modo_uso: producto.modo_uso,
      ingredientes: producto.ingredientes,
      peso_neto: producto.peso_neto,
      sabores: producto.sabores,
    })

    return (
      <ProductoDetalle
        producto={producto}
        relacionados={relacionados.status === 'fulfilled' ? relacionados.value : []}
        variantes={variantes.status === 'fulfilled' ? variantes.value : [] as ProductoVariante[]}
        comboItems={comboItems.status === 'fulfilled' ? comboItems.value : [] as ComboItem[]}
      />
    )
  } catch {
    notFound()
  }
}
