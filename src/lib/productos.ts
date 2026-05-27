import { supabase } from '@/lib/supabase'
import type { Categoria, Producto, ProductoVariante } from '@/types/database'

export async function getProductos(limit?: number): Promise<Producto[]> {
  let query = supabase
    .from('productos')
    .select('*, categoria:categorias(*)')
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
    .select('*, categoria:categorias!inner(*)')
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
    .select('*, categoria:categorias(*)')
    .eq('id', id)
    .single()

  if (error) {
    console.error('[getProductoById] Supabase error:', error.message)
    throw error
  }

  return data
}

export async function getVariantesByProductoId(productoId: string): Promise<ProductoVariante[]> {
  console.log('Buscando variantes para:', productoId)
  const { data, error } = await supabase
    .from('producto_variantes')
    .select('*')
    .eq('producto_id', productoId)
    .eq('activo', true)
  console.log('Resultado variantes:', { data, error })
  return data || []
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
