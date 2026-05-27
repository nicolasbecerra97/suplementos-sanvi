export type Categoria = {
  id: string
  nombre: string
  slug: string
  descripcion: string | null
  created_at: string
}

export type Producto = {
  id: string
  nombre: string
  descripcion: string | null
  precio: number
  precio_oferta: number | null
  categoria_id: string
  imagen_url: string | null
  stock: number
  activo: boolean
  created_at: string
  categoria?: Categoria
  beneficios: string[] | null
  modo_uso: string | null
  ingredientes: string | null
  peso_neto: string | null
  sabores: string[] | null
}

export type ProductoVariante = {
  id: string
  producto_id: string
  sabor: string
  stock: number
  precio_especial: number | null
  activo: boolean
}

export type Pedido = {
  id: string
  nombre_cliente: string
  telefono: string
  productos: any
  total: number
  estado: string
  created_at: string
}