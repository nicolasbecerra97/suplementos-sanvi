'use client'

import { useState } from 'react'
import { createSupabaseBrowser } from '@/lib/supabase-browser'

type CatRow = {
  id: string
  nombre: string
  slug: string
  descripcion: string | null
  created_at: string
  productoCount: number
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

async function fetchCats(): Promise<CatRow[]> {
  const sb = createSupabaseBrowser()
  const { data } = await sb
    .from('categorias')
    .select('*, productos(count)')
    .order('nombre')
  return (data ?? []).map((c: any) => ({
    id: c.id,
    nombre: c.nombre,
    slug: c.slug,
    descripcion: c.descripcion,
    created_at: c.created_at,
    productoCount: c.productos?.[0]?.count ?? 0,
  }))
}

export default function CategoriasClient({
  categorias: initial,
}: {
  categorias: CatRow[]
}) {
  const [cats, setCats] = useState<CatRow[]>(initial)

  // ── Add form ──────────────────────────────────────────
  const [addNombre, setAddNombre] = useState('')
  const [addSlug, setAddSlug] = useState('')
  const [addDesc, setAddDesc] = useState('')
  const [slugManual, setSlugManual] = useState(false)
  const [adding, setAdding] = useState(false)

  // ── Edit ──────────────────────────────────────────────
  const [editId, setEditId] = useState<string | null>(null)
  const [editNombre, setEditNombre] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [saving, setSaving] = useState(false)

  // ── Delete ────────────────────────────────────────────
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // ── Alerts ────────────────────────────────────────────
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const flash = (msg: string, type: 'ok' | 'err') => {
    if (type === 'ok') { setSuccess(msg); setError(null) }
    else { setError(msg); setSuccess(null) }
    setTimeout(() => { setSuccess(null); setError(null) }, 3500)
  }

  // ── Nombre → slug auto-sync ───────────────────────────
  const handleAddNombre = (val: string) => {
    setAddNombre(val)
    if (!slugManual) setAddSlug(slugify(val))
  }

  const handleAddSlug = (val: string) => {
    setAddSlug(val)
    setSlugManual(val !== slugify(addNombre))
  }

  // ── Add ───────────────────────────────────────────────
  const handleAdd = async () => {
    if (!addNombre.trim()) { flash('El nombre es obligatorio.', 'err'); return }
    if (!addSlug.trim()) { flash('El slug es obligatorio.', 'err'); return }
    if (cats.some(c => c.slug === addSlug.trim())) {
      flash('Ya existe una categoría con ese slug.', 'err'); return
    }

    setAdding(true)
    const sb = createSupabaseBrowser()
    const { error: err } = await sb.from('categorias').insert({
      nombre: addNombre.trim(),
      slug: addSlug.trim(),
      descripcion: addDesc.trim() || null,
    })

    if (err) { flash(`Error: ${err.message}`, 'err'); setAdding(false); return }

    flash('Categoría creada correctamente.', 'ok')
    setAddNombre(''); setAddSlug(''); setAddDesc(''); setSlugManual(false)
    setCats(await fetchCats())
    setAdding(false)
  }

  // ── Edit start ────────────────────────────────────────
  const startEdit = (cat: CatRow) => {
    setEditId(cat.id)
    setEditNombre(cat.nombre)
    setEditDesc(cat.descripcion ?? '')
    setDeleteId(null)
  }

  // ── Edit save ─────────────────────────────────────────
  const handleSaveEdit = async () => {
    if (!editNombre.trim()) { flash('El nombre es obligatorio.', 'err'); return }
    setSaving(true)
    const sb = createSupabaseBrowser()
    const { error: err } = await sb
      .from('categorias')
      .update({ nombre: editNombre.trim(), descripcion: editDesc.trim() || null })
      .eq('id', editId!)

    if (err) { flash(`Error: ${err.message}`, 'err'); setSaving(false); return }

    flash('Categoría actualizada.', 'ok')
    setEditId(null)
    setCats(await fetchCats())
    setSaving(false)
  }

  // ── Delete ────────────────────────────────────────────
  const handleDelete = async (id: string) => {
    const cat = cats.find(c => c.id === id)
    if (cat && cat.productoCount > 0) {
      flash(`No se puede eliminar: tiene ${cat.productoCount} producto(s) asociado(s).`, 'err')
      setDeleteId(null)
      return
    }

    setDeleting(true)
    const sb = createSupabaseBrowser()
    const { error: err } = await sb.from('categorias').delete().eq('id', id)

    if (err) { flash(`Error: ${err.message}`, 'err'); setDeleting(false); setDeleteId(null); return }

    flash('Categoría eliminada.', 'ok')
    setDeleteId(null)
    setCats(await fetchCats())
    setDeleting(false)
  }

  return (
    <>
      {/* Alerts */}
      {error && (
        <div className="adm-alert adm-alert-error" style={{ marginBottom: '1.5rem' }}>
          <i className="fa-solid fa-circle-exclamation" />{error}
        </div>
      )}
      {success && (
        <div className="adm-alert adm-alert-success" style={{ marginBottom: '1.5rem' }}>
          <i className="fa-solid fa-circle-check" />{success}
        </div>
      )}

      {/* Add form */}
      <div className="adm-card" style={{ marginBottom: '1.5rem' }}>
        <div className="adm-card-title">
          <i className="fa-solid fa-plus" style={{ color: 'var(--y)', marginRight: '.5rem' }} />
          Nueva categoría
        </div>
        <div className="adm-form-grid">
          <div className="adm-form-group">
            <label className="adm-label">Nombre *</label>
            <input
              className="adm-input"
              placeholder="Ej: Proteínas"
              value={addNombre}
              onChange={e => handleAddNombre(e.target.value)}
            />
          </div>

          <div className="adm-form-group">
            <label className="adm-label">Slug *</label>
            <input
              className="adm-input"
              placeholder="proteinas"
              value={addSlug}
              onChange={e => handleAddSlug(e.target.value)}
            />
            <span className="adm-hint">Se genera automáticamente. Usado en URLs.</span>
          </div>

          <div className="adm-form-group full">
            <label className="adm-label">Descripción</label>
            <input
              className="adm-input"
              placeholder="Descripción opcional de la categoría..."
              value={addDesc}
              onChange={e => setAddDesc(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <button
            className="adm-btn adm-btn-primary"
            onClick={handleAdd}
            disabled={adding}
          >
            {adding
              ? <><i className="fa-solid fa-spinner fa-spin" />Creando...</>
              : <><i className="fa-solid fa-plus" />Crear categoría</>
            }
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="adm-section-head">
        <div className="adm-section-title">
          {cats.length} categoría{cats.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Slug</th>
              <th>Descripción</th>
              <th>Productos</th>
              <th style={{ width: 180 }}></th>
            </tr>
          </thead>
          <tbody>
            {!cats.length ? (
              <tr>
                <td colSpan={5}>
                  <div className="adm-empty">No hay categorías todavía.</div>
                </td>
              </tr>
            ) : (
              cats.map(cat => {
                const isEditing = editId === cat.id
                const isDeleting = deleteId === cat.id

                return (
                  <tr key={cat.id}>
                    {/* Nombre */}
                    <td>
                      {isEditing ? (
                        <input
                          className="adm-variant-input"
                          value={editNombre}
                          onChange={e => setEditNombre(e.target.value)}
                          autoFocus
                          style={{ width: '100%' }}
                        />
                      ) : (
                        <div className="adm-table-name">{cat.nombre}</div>
                      )}
                    </td>

                    {/* Slug */}
                    <td>
                      <code style={{
                        fontFamily: 'monospace',
                        fontSize: '.78rem',
                        color: 'var(--tm)',
                        background: 'rgba(255,255,255,.05)',
                        padding: '.15rem .4rem',
                        borderRadius: 4,
                      }}>
                        {cat.slug}
                      </code>
                    </td>

                    {/* Descripción */}
                    <td>
                      {isEditing ? (
                        <input
                          className="adm-variant-input"
                          value={editDesc}
                          onChange={e => setEditDesc(e.target.value)}
                          placeholder="Descripción (opcional)"
                          style={{ width: '100%' }}
                        />
                      ) : (
                        <span style={{ color: 'var(--tm)', fontSize: '.82rem' }}>
                          {cat.descripcion ?? <em style={{ opacity: .4 }}>—</em>}
                        </span>
                      )}
                    </td>

                    {/* Conteo */}
                    <td>
                      <span className={`adm-badge ${cat.productoCount > 0 ? 'adm-badge-green' : 'adm-badge-gray'}`}>
                        {cat.productoCount}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      {isEditing ? (
                        <div className="adm-table-actions">
                          <button
                            className="adm-btn adm-btn-primary adm-btn-sm"
                            onClick={handleSaveEdit}
                            disabled={saving}
                          >
                            {saving
                              ? <i className="fa-solid fa-spinner fa-spin" />
                              : <><i className="fa-solid fa-floppy-disk" />Guardar</>
                            }
                          </button>
                          <button
                            className="adm-btn adm-btn-ghost adm-btn-sm"
                            onClick={() => setEditId(null)}
                            disabled={saving}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : isDeleting ? (
                        <div className="adm-table-actions">
                          <span style={{ fontFamily: 'var(--fb)', fontSize: '.75rem', color: '#f87171' }}>
                            ¿Eliminar?
                          </span>
                          <button
                            className="adm-btn adm-btn-danger adm-btn-sm"
                            onClick={() => handleDelete(cat.id)}
                            disabled={deleting}
                          >
                            {deleting
                              ? <i className="fa-solid fa-spinner fa-spin" />
                              : <><i className="fa-solid fa-trash" />Sí, borrar</>
                            }
                          </button>
                          <button
                            className="adm-btn adm-btn-ghost adm-btn-sm"
                            onClick={() => setDeleteId(null)}
                            disabled={deleting}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <div className="adm-table-actions">
                          <button
                            className="adm-btn adm-btn-secondary adm-btn-sm"
                            onClick={() => startEdit(cat)}
                          >
                            <i className="fa-solid fa-pen" />Editar
                          </button>
                          <button
                            className="adm-btn adm-btn-danger adm-btn-sm"
                            onClick={() => { setDeleteId(cat.id); setEditId(null) }}
                          >
                            <i className="fa-solid fa-trash" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
