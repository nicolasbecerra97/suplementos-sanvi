'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { Producto, ProductoVariante, Categoria, Marca } from '@/types/database'
import { createSupabaseBrowser } from '@/lib/supabase-browser'
import { formatPrice } from '@/lib/catalog'

type VarianteRow = {
  _key: string
  id?: string
  sabor: string
  stock: number
  precio_especial: string
  activo: boolean
  _deleted: boolean
  imagen_url: string | null
  imageFile: File | null
  imagePreview: string
}

function makeKey() {
  return Math.random().toString(36).slice(2)
}

export default function ProductoForm({
  producto,
  variantes,
  categorias,
  marcas,
}: {
  producto: Producto | null
  variantes: ProductoVariante[]
  categorias: Categoria[]
  marcas: Marca[]
}) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  // Basic fields
  const [nombre, setNombre] = useState(producto?.nombre ?? '')
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? '')
  const [precio, setPrecio] = useState(String(producto?.precio ?? ''))
  const [precioOferta, setPrecioOferta] = useState(String(producto?.precio_oferta ?? ''))
  const [stock, setStock] = useState(String(producto?.stock ?? '0'))
  const [orden, setOrden] = useState(String((producto as any)?.orden ?? '0'))
  const [categoriaId, setCategoriaId] = useState(producto?.categoria_id ?? '')
  const [marcaId, setMarcaId] = useState(producto?.marca_id ?? '')
  const [activo, setActivo] = useState(producto?.activo ?? true)
  const [pesoNeto, setPesoNeto] = useState(producto?.peso_neto ?? '')
  const [modoUso, setModoUso] = useState(producto?.modo_uso ?? '')
  const [ingredientes, setIngredientes] = useState(producto?.ingredientes ?? '')

  // Array fields (tags)
  const [beneficios, setBeneficios] = useState<string[]>(producto?.beneficios ?? [])
  const [benInput, setBenInput] = useState('')
  const [sabores, setSabores] = useState<string[]>(producto?.sabores ?? [])
  const [saborInput, setSaborInput] = useState('')

  // Image
  const [imagenUrl, setImagenUrl] = useState(producto?.imagen_url ?? '')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState(producto?.imagen_url ?? '')

  // Variants
  const [variantRows, setVariantRows] = useState<VarianteRow[]>(
    variantes.map(v => ({
      _key: makeKey(),
      id: v.id,
      sabor: v.sabor,
      stock: v.stock,
      precio_especial: v.precio_especial != null ? String(v.precio_especial) : '',
      activo: v.activo,
      _deleted: false,
      imagen_url: v.imagen_url,
      imageFile: null,
      imagePreview: v.imagen_url ?? '',
    }))
  )

  // UI state
  const [saving, setSaving] = useState(false)

  // Toast
  type Toast = { type: 'success' | 'error'; msg: string; hide: boolean }
  const [toast, setToast] = useState<Toast | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = (type: 'success' | 'error', msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ type, msg, hide: false })
    toastTimer.current = setTimeout(() => {
      setToast(t => t ? { ...t, hide: true } : null)
      setTimeout(() => setToast(null), 400)
    }, 3000)
  }

  // --- Tags helpers ---
  const addTag = (list: string[], setter: (v: string[]) => void, value: string) => {
    const v = value.trim()
    if (v && !list.includes(v)) setter([...list, v])
  }

  const removeTag = (list: string[], setter: (v: string[]) => void, index: number) => {
    setter(list.filter((_, i) => i !== index))
  }

  // --- Image ---
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  // --- Variants ---
  const addVariant = () => {
    setVariantRows(prev => [
      ...prev,
      { _key: makeKey(), sabor: '', stock: 0, precio_especial: '', activo: true, _deleted: false, imagen_url: null, imageFile: null, imagePreview: '' },
    ])
  }

  const updateVariant = (key: string, field: keyof VarianteRow, value: any) => {
    setVariantRows(prev =>
      prev.map(r => r._key === key ? { ...r, [field]: value } : r)
    )
  }

  const handleVariantImage = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setVariantRows(prev =>
      prev.map(r => r._key === key
        ? { ...r, imageFile: file, imagePreview: URL.createObjectURL(file) }
        : r
      )
    )
  }

  const clearVariantImage = (key: string) => {
    setVariantRows(prev =>
      prev.map(r => r._key === key
        ? { ...r, imageFile: null, imagePreview: '', imagen_url: null }
        : r
      )
    )
  }

  const deleteVariant = (key: string) => {
    setVariantRows(prev =>
      prev.map(r => r._key === key ? { ...r, _deleted: true } : r)
    )
  }

  // --- Save ---
  const handleSave = async () => {
    if (!nombre.trim()) { showToast('error', 'El nombre es obligatorio.'); return }
    if (!precio || isNaN(Number(precio))) { showToast('error', 'El precio debe ser un número válido.'); return }
    if (!categoriaId) { showToast('error', 'Seleccioná una categoría.'); return }

    setSaving(true)

    const sb = createSupabaseBrowser()

    // Upload product image if new file selected
    let finalImagenUrl = imagenUrl
    if (imageFile) {
      const ext = imageFile.name.split('.').pop()
      const path = `${producto?.id ?? makeKey()}.${ext}`
      const { error: uploadError } = await sb.storage
        .from('productos')
        .upload(path, imageFile, { upsert: true })

      if (uploadError) {
        showToast('error', `Error al subir imagen: ${uploadError.message}`)
        setSaving(false)
        return
      }

      const { data: urlData } = sb.storage.from('productos').getPublicUrl(path)
      finalImagenUrl = urlData.publicUrl
    }

    const payload = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      precio: Number(precio),
      precio_oferta: precioOferta ? Number(precioOferta) : null,
      stock: Number(stock),
      orden: Number(orden),
      categoria_id: categoriaId,
      marca_id: marcaId || null,
      activo,
      imagen_url: finalImagenUrl || null,
      peso_neto: pesoNeto.trim() || null,
      modo_uso: modoUso.trim() || null,
      ingredientes: ingredientes.trim() || null,
      beneficios: beneficios.length ? beneficios : null,
      sabores: sabores.length ? sabores : null,
    }

    let productoId = producto?.id

    if (!productoId) {
      const { data, error: insertError } = await sb
        .from('productos')
        .insert(payload)
        .select('id')
        .single()

      if (insertError || !data) {
        showToast('error', `Error al crear: ${insertError?.message}`)
        setSaving(false)
        return
      }
      productoId = data.id
    } else {
      const { error: updateError } = await sb
        .from('productos')
        .update(payload)
        .eq('id', productoId)

      if (updateError) {
        showToast('error', `Error al guardar: ${updateError.message}`)
        setSaving(false)
        return
      }
    }

    // Handle variants
    const activeVariants = variantRows.filter(r => !r._deleted)
    const deletedIds = variantRows.filter(r => r._deleted && r.id).map(r => r.id!)

    if (deletedIds.length) {
      await sb.from('producto_variantes').delete().in('id', deletedIds)
    }

    for (const v of activeVariants) {
      if (!v.sabor.trim()) continue

      // Upload variant image if new file
      let varImgUrl = v.imagen_url
      if (v.imageFile) {
        const ext = v.imageFile.name.split('.').pop()
        const path = `variantes/${productoId}_${v._key}.${ext}`
        const { error: upErr } = await sb.storage
          .from('productos')
          .upload(path, v.imageFile, { upsert: true })
        if (!upErr) {
          const { data: urlData } = sb.storage.from('productos').getPublicUrl(path)
          varImgUrl = urlData.publicUrl
        }
      }

      const vPayload = {
        producto_id: productoId,
        sabor: v.sabor.trim(),
        stock: Number(v.stock),
        precio_especial: v.precio_especial ? Number(v.precio_especial) : null,
        activo: v.activo,
        imagen_url: varImgUrl || null,
      }
      if (v.id) {
        await sb.from('producto_variantes').update(vPayload).eq('id', v.id)
      } else {
        await sb.from('producto_variantes').insert(vPayload)
      }
    }

    showToast('success', producto ? 'Producto actualizado correctamente' : '¡Producto creado!')
    setSaving(false)

    if (!producto) {
      router.push(`/admin/productos/${productoId}`)
    }
  }

  const activeRows = variantRows.filter(r => !r._deleted)
  const deletedRows = variantRows.filter(r => r._deleted)

  return (
    <div style={{ maxWidth: 900 }}>
      {toast && (
        <div className={`adm-toast adm-toast-${toast.type}${toast.hide ? ' hide' : ''}`}>
          <i className={`adm-toast-icon fa-solid ${toast.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} />
          <span className="adm-toast-msg">{toast.msg}</span>
        </div>
      )}

      {/* Main fields */}
      <div className="adm-card" style={{ marginBottom: '1.5rem' }}>
        <div className="adm-card-title">Información general</div>
        <div className="adm-form-grid">
          <div className="adm-form-group full">
            <label className="adm-label">Nombre *</label>
            <input
              className="adm-input"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              placeholder="Ej: Whey Protein Star 1kg"
            />
          </div>

          <div className="adm-form-group full">
            <label className="adm-label">Descripción</label>
            <textarea
              className="adm-textarea"
              value={descripcion}
              onChange={e => setDescripcion(e.target.value)}
              placeholder="Descripción corta del producto..."
            />
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Precio *</label>
            <input
              className="adm-input"
              type="number"
              min="0"
              step="0.01"
              value={precio}
              onChange={e => setPrecio(e.target.value)}
              placeholder="38500"
            />
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Precio oferta</label>
            <input
              className="adm-input"
              type="number"
              min="0"
              step="0.01"
              value={precioOferta}
              onChange={e => setPrecioOferta(e.target.value)}
              placeholder="Dejar vacío si no hay oferta"
            />
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Categoría *</label>
            <select
              className="adm-select"
              value={categoriaId}
              onChange={e => setCategoriaId(e.target.value)}
            >
              <option value="">Seleccionar categoría...</option>
              {categorias.map(c => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Marca</label>
            <select
              className="adm-select"
              value={marcaId}
              onChange={e => setMarcaId(e.target.value)}
            >
              <option value="">Sin marca</option>
              {marcas.map(m => (
                <option key={m.id} value={m.id}>{m.nombre}</option>
              ))}
            </select>
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Stock base</label>
            <input
              className="adm-input"
              type="number"
              min="0"
              value={stock}
              onChange={e => setStock(e.target.value)}
              placeholder="0"
            />
            <span className="adm-hint">Si usás variantes, el stock se gestiona por variante</span>
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Orden</label>
            <input
              className="adm-input"
              type="number"
              min="0"
              value={orden}
              onChange={e => setOrden(e.target.value)}
              placeholder="0"
            />
            <span className="adm-hint">Menor número = aparece primero</span>
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Peso neto</label>
            <input
              className="adm-input"
              value={pesoNeto}
              onChange={e => setPesoNeto(e.target.value)}
              placeholder="Ej: 1 kg, 300 gr"
            />
          </div>

          <div className="adm-form-group" style={{ alignSelf: 'center' }}>
            <label className="adm-check-row">
              <input
                type="checkbox"
                checked={activo}
                onChange={e => setActivo(e.target.checked)}
              />
              <span className="adm-check-label">Producto activo (visible en el sitio)</span>
            </label>
          </div>
        </div>
      </div>

      {/* Image */}
      <div className="adm-card" style={{ marginBottom: '1.5rem' }}>
        <div className="adm-card-title">Imagen del producto</div>
        <div className="adm-img-area">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
          {imagePreview ? (
            <>
              <img src={imagePreview} alt="Preview" className="adm-img-preview" />
              <div className="adm-img-text">Hacé clic para cambiar la imagen</div>
            </>
          ) : (
            <>
              <div className="adm-img-placeholder">
                <i className="fa-solid fa-image" />
              </div>
              <div className="adm-img-text">
                <strong>Hacé clic para subir una imagen</strong><br />
                PNG, JPG, WEBP hasta 5MB
              </div>
            </>
          )}
        </div>
        {imagePreview && (
          <button
            className="adm-btn adm-btn-danger adm-btn-sm"
            style={{ marginTop: '.75rem' }}
            onClick={() => { setImageFile(null); setImagePreview(''); setImagenUrl('') }}
            type="button"
          >
            <i className="fa-solid fa-trash" />Quitar imagen
          </button>
        )}
        <div className="adm-hint" style={{ marginTop: '.5rem' }}>
          Requiere bucket público <strong>productos</strong> en Supabase Storage
        </div>
      </div>

      {/* Variants */}
      <div className="adm-variants" style={{ marginBottom: '1.5rem' }}>
        <div className="adm-variants-head">
          <div className="adm-variants-title">
            <i className="fa-solid fa-palette" style={{ color: 'var(--y)', marginRight: '.5rem' }} />
            Variantes / Sabores
          </div>
          <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={addVariant} type="button">
            <i className="fa-solid fa-plus" />Agregar sabor
          </button>
        </div>

        {activeRows.length === 0 ? (
          <div className="adm-variants-empty">
            Sin variantes. El stock se toma del campo "Stock base".
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem', padding: '1rem 1.25rem' }}>
            {activeRows.map(row => (
              <div key={row._key} style={{ border: '1px solid var(--b2)', borderRadius: 8, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                {/* Row top: inputs */}
                <div className="adm-variant-row">
                  <input
                    className="adm-variant-input"
                    placeholder="Ej: Chocolate"
                    value={row.sabor}
                    onChange={e => updateVariant(row._key, 'sabor', e.target.value)}
                  />
                  <input
                    className="adm-variant-input"
                    type="number"
                    min="0"
                    placeholder="Stock"
                    value={row.stock}
                    onChange={e => updateVariant(row._key, 'stock', Number(e.target.value))}
                  />
                  <input
                    className="adm-variant-input"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Precio especial"
                    value={row.precio_especial}
                    onChange={e => updateVariant(row._key, 'precio_especial', e.target.value)}
                  />
                  <label className="adm-check-row" style={{ justifyContent: 'center' }}>
                    <input
                      type="checkbox"
                      checked={row.activo}
                      onChange={e => updateVariant(row._key, 'activo', e.target.checked)}
                    />
                  </label>
                  <button
                    className="adm-btn adm-btn-danger adm-btn-sm"
                    onClick={() => deleteVariant(row._key)}
                    type="button"
                    title="Eliminar variante"
                  >
                    <i className="fa-solid fa-trash" />
                  </button>
                </div>

                {/* Variant image */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                  <label style={{ fontFamily: 'var(--fb)', fontSize: '.72rem', color: 'var(--tm)', whiteSpace: 'nowrap' }}>
                    Imagen variante:
                  </label>
                  {row.imagePreview ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      <img
                        src={row.imagePreview}
                        alt={row.sabor}
                        style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--b2)' }}
                      />
                      <button
                        className="adm-btn adm-btn-ghost adm-btn-sm"
                        type="button"
                        onClick={() => clearVariantImage(row._key)}
                      >
                        <i className="fa-solid fa-xmark" />Quitar
                      </button>
                    </div>
                  ) : (
                    <label
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '.4rem',
                        padding: '.3rem .7rem', borderRadius: 6, border: '1px dashed var(--b3)',
                        cursor: 'pointer', fontFamily: 'var(--fb)', fontSize: '.72rem', color: 'var(--tm)',
                      }}
                    >
                      <i className="fa-solid fa-image" />Subir imagen
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={e => handleVariantImage(row._key, e)}
                      />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {deletedRows.filter(r => r.id).length > 0 && (
          <div style={{ padding: '.5rem 1.25rem', borderTop: '1px solid var(--b2)' }}>
            <div className="adm-hint" style={{ color: '#f87171' }}>
              {deletedRows.filter(r => r.id).length} variante(s) marcada(s) para eliminar al guardar
            </div>
          </div>
        )}
      </div>

      {/* Extra info */}
      <div className="adm-card" style={{ marginBottom: '1.5rem' }}>
        <div className="adm-card-title">Información adicional</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="adm-form-group">
            <label className="adm-label">Beneficios</label>
            <div className="adm-tags-wrap">
              {beneficios.map((b, i) => (
                <span key={i} className="adm-tag">
                  {b}
                  <button className="adm-tag-rm" onClick={() => removeTag(beneficios, setBeneficios, i)} type="button">
                    <i className="fa-solid fa-xmark" />
                  </button>
                </span>
              ))}
              <input
                className="adm-tags-input"
                placeholder="Escribí y presioná Enter..."
                value={benInput}
                onChange={e => setBenInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag(beneficios, setBeneficios, benInput)
                    setBenInput('')
                  }
                }}
              />
            </div>
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Sabores (estáticos, sin stock por variante)</label>
            <div className="adm-tags-wrap">
              {sabores.map((s, i) => (
                <span key={i} className="adm-tag">
                  {s}
                  <button className="adm-tag-rm" onClick={() => removeTag(sabores, setSabores, i)} type="button">
                    <i className="fa-solid fa-xmark" />
                  </button>
                </span>
              ))}
              <input
                className="adm-tags-input"
                placeholder="Escribí y presioná Enter..."
                value={saborInput}
                onChange={e => setSaborInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag(sabores, setSabores, saborInput)
                    setSaborInput('')
                  }
                }}
              />
            </div>
            <span className="adm-hint">Solo si no usás variantes con stock individual</span>
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Modo de uso</label>
            <textarea
              className="adm-textarea"
              value={modoUso}
              onChange={e => setModoUso(e.target.value)}
              placeholder="Instrucciones de uso del producto..."
            />
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Ingredientes</label>
            <textarea
              className="adm-textarea"
              value={ingredientes}
              onChange={e => setIngredientes(e.target.value)}
              placeholder="Lista de ingredientes..."
            />
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="adm-form-footer">
        <button
          type="button"
          className="adm-btn adm-btn-ghost"
          onClick={() => router.push('/admin/productos')}
        >
          <i className="fa-solid fa-arrow-left" />Volver
        </button>
        <div className="adm-form-footer-actions">
          {producto && (
            <a
              href={`/productos/${producto.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn-secondary"
            >
              <i className="fa-solid fa-arrow-up-right-from-square" />Ver en sitio
            </a>
          )}
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving
              ? <><i className="fa-solid fa-spinner fa-spin" />Guardando...</>
              : <><i className="fa-solid fa-floppy-disk" />{producto ? 'Guardar cambios' : 'Crear producto'}</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}
