import { getProductos, getCategorias } from '@/lib/productos'
import ProductosClient from './ProductosClient'

export const metadata = {
  title: 'Catálogo | Suplementos Sanvi',
}

export default async function ProductosPage() {
  const [productos, categorias] = await Promise.all([
    getProductos(),
    getCategorias(),
  ])
  return <ProductosClient productos={productos} categorias={categorias} />
}
