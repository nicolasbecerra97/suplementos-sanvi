import { supabase } from '@/lib/supabase'
import type { Categoria, ComboItem, Marca, Producto, ProductoVariante } from '@/types/database'

const PRODUCTO_SELECT = '*, categoria:categorias(id, nombre, slug), marca:marcas(id, nombre, slug), variantes:producto_variantes(id, sabor, stock, imagen_url, activo)'

export async function getProductos(limit?: number): Promise<Producto[]> {
  let query = supabase
    .from('productos')
    .select(PRODUCTO_SELECT)
    .eq('activo', true)
    .order('orden', { ascending: true })

  if (limit) query = query.limit(limit)

  const { data, error } = await query

  if (error) {
    console.error('[getProductos] Supabase error:', error.message, error.details, error.hint)
    throw error
  }

  console.log(`[getProductos] OK — ${data?.length ?? 0} productos`)
  return data ?? []
}

export async function getProductosPorCategoria(categoriaSlug: string): Promise<Producto[]> {
  const { data, error } = await supabase
    .from('productos')
    .select('*, categoria:categorias!inner(id, nombre, slug), marca:marcas(id, nombre, slug)')
    .eq('activo', true)
    .eq('categorias.slug', categoriaSlug)
    .order('nombre')

  if (error) {
    console.error('[getProductosPorCategoria] Supabase error:', error.message, error.details, error.hint)
    throw error
  }

  console.log(`[getProductosPorCategoria] OK — ${data?.length ?? 0} productos para slug="${categoriaSlug}"`)
  return data ?? []
}

export async function getProductoById(id: string): Promise<Producto> {
  const { data, error } = await supabase
    .from('productos')
    .select(PRODUCTO_SELECT)
    .eq('id', id)
    .single()

  if (error) {
    console.error('[getProductoById] Supabase error:', error.message)
    throw error
  }

  return data
}

export async function getVariantesByProductoId(productoId: string): Promise<ProductoVariante[]> {
  const { data, error } = await supabase
    .from('producto_variantes')
    .select('id, producto_id, sabor, stock, precio_especial, imagen_url, activo')
    .eq('producto_id', productoId)
    .eq('activo', true)
  if (error) console.error('[getVariantesByProductoId]', error.message)
  return data || []
}

export async function getComboItems(comboId: string): Promise<ComboItem[]> {
  const { data, error } = await supabase
    .from('combo_items')
    .select('id, cantidad, producto_id, producto:productos!combo_items_producto_id_fkey(id, nombre, precio, imagen_url)')
    .eq('combo_id', comboId)
  if (error) console.error('[getComboItems]', error.message)
  return (data as unknown as ComboItem[]) || []
}

export async function getMarcas(): Promise<Marca[]> {
  const { data, error } = await supabase
    .from('marcas')
    .select('*')
    .order('nombre')
  if (error) console.error('[getMarcas]', error.message)
  return data ?? []
}

export async function getCategorias(): Promise<Categoria[]> {
  const { data, error } = await supabase
    .from('categorias')
    .select('*')
    .order('nombre')

  if (error) {
    console.error('[getCategorias] Supabase error:', error.message, error.details, error.hint)
    throw error
  }

  console.log(`[getCategorias] OK — ${data?.length ?? 0} categorías`)
  return data ?? []
}
