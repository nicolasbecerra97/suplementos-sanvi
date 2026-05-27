import { getProductos, getCategorias } from '@/lib/productos'
import HomePage from './components/HomePage'
import type { Producto, Categoria } from '@/types/database'

export default async function Page() {
  let productos: Producto[] = []
  let categorias: Categoria[] = []
  let fetchError: string | null = null

  try {
    ;[productos, categorias] = await Promise.all([
      getProductos(),
      getCategorias(),
    ])
  } catch (err) {
    fetchError = err instanceof Error
      ? `${err.message}${(err as any).details ? '\n\nDetalles: ' + (err as any).details : ''}${(err as any).hint ? '\n\nSugerencia: ' + (err as any).hint : ''}`
      : String(err)
    console.error('[Page] Falló la carga de datos:', fetchError)
  }

  if (fetchError) {
    return (
      <div className="db-error">
        <h1>Error al conectar con Supabase</h1>
        <pre>{fetchError}</pre>
        <p>
          El error completo también aparece en la terminal donde corre{' '}
          <code>npm run dev</code>.
        </p>
        <ul>
          <li>
            Verificá que las tablas <code>productos</code> y <code>categorias</code> existen
            en el proyecto de Supabase.
          </li>
          <li>
            Verificá las políticas de Row Level Security (RLS): debe existir una política{' '}
            <code>SELECT</code> para el rol <code>anon</code> en ambas tablas.
          </li>
          <li>
            Confirmá que <code>.env.local</code> tiene <code>NEXT_PUBLIC_SUPABASE_URL</code>{' '}
            y <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> correctos.
          </li>
          <li>
            La foreign key <code>productos.categoria_id → categorias.id</code> debe existir
            en la base de datos para que el join funcione.
          </li>
        </ul>
      </div>
    )
  }

  return <HomePage productos={productos} categorias={categorias} />
}
