export type Categoria = {
  id: string
  nombre: string
  slug: string
  descripcion: string | null
  created_at: string
}

export type Marca = {
  id: string
  nombre: string
  slug: string
  created_at: string
}

export type Producto = {
  id: string
  nombre: string
  descripcion: string | null
  precio: number
  precio_oferta: number | null
  categoria_id: string
  marca_id: string | null
  imagen_url: string | null
  stock: number
  activo: boolean
  orden: number
  created_at: string
  categoria?: Categoria
  marca?: Marca
  beneficios: string[] | null
  modo_uso: string | null
  ingredientes: string | null
  peso_neto: string | null
  sabores: string[] | null
  variantes?: Pick<ProductoVariante, 'id' | 'sabor' | 'stock' | 'imagen_url' | 'activo'>[]
}

export type ProductoVariante = {
  id: string
  producto_id: string
  sabor: string
  stock: number
  precio_especial: number | null
  imagen_url: string | null
  activo: boolean
}

export type ComboItem = {
  id: string
  combo_id?: string
  producto_id: string
  cantidad: number
  producto?: Producto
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