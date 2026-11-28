import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, ImageUp, Loader2, Trash2, TriangleAlert, Upload, XCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import { toast } from 'sonner'
import { SimpleSelect, type SelectOption } from '@/components/shared/SimpleSelect'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { productKeys } from '../hooks/useProducts'
import { matchImageToProduct, prepareImage, type MatchKind } from '../lib/bulkImages'
import { deleteProductImage, listImageTargets, setProductImage, uploadProductImage } from '../services/products.service'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SOURCE_BYTES = 15 * 1024 * 1024
const CONCURRENCY = 3

type RowStatus = 'ready' | 'uploading' | 'done' | 'error'

interface Row {
  key: string
  file: File
  preview: string
  productId: string | null
  kind: MatchKind
  status: RowStatus
  message?: string
}

const kindLabels: Record<MatchKind, string> = {
  sku: 'Por código',
  name: 'Por nombre',
  none: 'Sin coincidencia',
  ambiguous: 'Nombre repetido',
}

interface BulkImageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Subida masiva de imágenes de productos. El nombre de cada archivo indica su
 * producto: el código ("T-01.jpg") o el nombre ("Higabil.png"). Antes de subir,
 * las imágenes se reducen a 1200 px y se comprimen.
 */
export function BulkImageDialog({ open, onOpenChange }: BulkImageDialogProps) {
  const queryClient = useQueryClient()
  const targets = useQuery({ queryKey: [...productKeys.all, 'image-targets'], queryFn: listImageTargets, enabled: open })
  const [rows, setRows] = useState<Row[]>([])
  const [replace, setReplace] = useState(true)
  const [running, setRunning] = useState(false)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const rowsRef = useRef(rows)
  rowsRef.current = rows

  // Liberar las vistas previas al cerrar o desmontar.
  useEffect(() => () => rowsRef.current.forEach((row) => URL.revokeObjectURL(row.preview)), [])

  const products = useMemo(() => targets.data ?? [], [targets.data])
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
  const productOptions: SelectOption[] = useMemo(
    () => [{ value: 'none', label: '— Sin asignar —' }, ...products.map((p) => ({ value: p.id, label: `${p.sku} · ${p.name}` }))],
    [products],
  )

  // Productos elegidos por más de un archivo.
  const duplicated = useMemo(() => {
    const count = new Map<string, number>()
    for (const row of rows) if (row.productId && row.status !== 'done') count.set(row.productId, (count.get(row.productId) ?? 0) + 1)
    return new Set([...count].filter(([, n]) => n > 1).map(([id]) => id))
  }, [rows])

  const addFiles = (files: FileList | File[]) => {
    const list = [...files]
    const rejected = list.filter((f) => !ACCEPTED.includes(f.type) || f.size > MAX_SOURCE_BYTES)
    if (rejected.length) toast.error(`${rejected.length} archivo(s) no son JPG, PNG o WEBP de hasta 15 MB y se omitieron.`)
    const accepted = list.filter((f) => !rejected.includes(f))
    setRows((current) => {
      const known = new Set(current.map((r) => `${r.file.name}:${r.file.size}`))
      const added = accepted
        .filter((file) => !known.has(`${file.name}:${file.size}`))
        .map((file) => {
          const match = matchImageToProduct(file.name, products)
          return { key: crypto.randomUUID(), file, preview: URL.createObjectURL(file), productId: match.productId, kind: match.kind, status: 'ready' as const }
        })
      return [...current, ...added].sort((a, b) => a.file.name.localeCompare(b.file.name, 'es', { numeric: true }))
    })
  }

  const update = (key: string, patch: Partial<Row>) => setRows((current) => current.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const removeRow = (key: string) =>
    setRows((current) => {
      const row = current.find((r) => r.key === key)
      if (row) URL.revokeObjectURL(row.preview)
      return current.filter((r) => r.key !== key)
    })

  const pendingRows = rows.filter(
    (r) => r.status !== 'done' && r.productId && !duplicated.has(r.productId) && (replace || !byId.get(r.productId)?.imagePath),
  )

  const uploadOne = async (row: Row) => {
    const product = byId.get(row.productId!)
    if (!product) return
    update(row.key, { status: 'uploading', message: undefined })
    let uploaded: string | null = null
    try {
      const prepared = await prepareImage(row.file)
      uploaded = await uploadProductImage(prepared)
      await setProductImage(product.id, uploaded)
      if (product.imagePath && product.imagePath !== uploaded) void deleteProductImage(product.imagePath)
      product.imagePath = uploaded
      update(row.key, { status: 'done' })
    } catch (error) {
      if (uploaded) void deleteProductImage(uploaded)
      update(row.key, { status: 'error', message: error instanceof Error ? error.message : 'No se pudo subir.' })
    }
  }

  const start = async () => {
    const queue = [...pendingRows]
    if (!queue.length) return
    setRunning(true)
    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
      for (let row = queue.shift(); row; row = queue.shift()) await uploadOne(row)
    })
    await Promise.all(workers)
    setRunning(false)
    void queryClient.invalidateQueries({ queryKey: productKeys.all })
    const done = rowsRef.current.filter((r) => r.status === 'done').length
    const failed = rowsRef.current.filter((r) => r.status === 'error').length
    if (failed) toast.error(`${failed} imagen(es) no se pudieron subir. Puedes reintentarlas.`)
    else toast.success(`${done} imagen(es) subidas.`)
  }

  const close = (next: boolean) => {
    if (running) return
    if (!next) {
      rows.forEach((r) => URL.revokeObjectURL(r.preview))
      setRows([])
    }
    onOpenChange(next)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    if (!running && event.dataTransfer.files.length) addFiles(event.dataTransfer.files)
  }

  const done = rows.filter((r) => r.status === 'done').length
  const unassigned = rows.filter((r) => !r.productId && r.status !== 'done').length

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Subir imágenes de productos</DialogTitle>
          <DialogDescription>
            Nombra cada archivo con el <strong>código</strong> del producto (<code>T-01.jpg</code>) o su <strong>nombre</strong> (<code>Higabil.png</code>).
            Se reducen y comprimen automáticamente antes de subir.
          </DialogDescription>
        </DialogHeader>

        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-5 text-center transition',
            dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/30',
          )}
        >
          <ImageUp className="size-7 text-muted-foreground" />
          <p className="text-sm">
            Arrastra aquí las imágenes o{' '}
            <button type="button" className="font-semibold text-primary underline-offset-2 hover:underline" onClick={() => inputRef.current?.click()} disabled={running}>
              elígelas de tu equipo
            </button>
          </p>
          <p className="text-xs text-muted-foreground">JPG, PNG o WEBP · puedes seleccionar todas a la vez</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(',')}
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </div>

        {targets.isError && <p className="text-sm text-destructive">No se pudieron cargar los productos. Cierra y vuelve a intentarlo.</p>}

        {rows.length > 0 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {rows.length} archivo(s) · {done} subidas{unassigned ? ` · ${unassigned} sin producto` : ''}
                {duplicated.size ? ` · ${duplicated.size} producto(s) con más de una imagen` : ''}
              </span>
              <label className="flex cursor-pointer items-center gap-2 text-foreground">
                <input type="checkbox" className="size-4 accent-primary" checked={replace} onChange={(e) => setReplace(e.target.checked)} disabled={running} />
                Reemplazar imágenes existentes
              </label>
            </div>

            <ul className="min-h-0 flex-1 divide-y overflow-y-auto rounded-xl border">
              {rows.map((row) => {
                const product = row.productId ? byId.get(row.productId) : undefined
                const isDuplicate = !!row.productId && duplicated.has(row.productId)
                const skipped = !!product?.imagePath && !replace && row.status === 'ready'
                return (
                  <li key={row.key} className="flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <img src={row.preview} alt="" className="size-12 shrink-0 rounded-lg border object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium" title={row.file.name}>
                          {row.file.name}
                        </p>
                        <p
                          className={cn(
                            'flex items-center gap-1 text-xs',
                            row.status === 'error' || isDuplicate || !row.productId ? 'text-destructive' : 'text-muted-foreground',
                          )}
                        >
                          {row.status === 'done' && <><CheckCircle2 className="size-3.5 text-success" /> Subida</>}
                          {row.status === 'uploading' && <><Loader2 className="size-3.5 animate-spin" /> Subiendo…</>}
                          {row.status === 'error' && <><XCircle className="size-3.5" /> {row.message}</>}
                          {row.status === 'ready' &&
                            (isDuplicate ? (
                              <><TriangleAlert className="size-3.5" /> Otro archivo usa este producto</>
                            ) : !row.productId ? (
                              <><TriangleAlert className="size-3.5" /> {kindLabels[row.kind]}: elige el producto</>
                            ) : skipped ? (
                              'Ya tiene imagen: se omitirá'
                            ) : (
                              `${kindLabels[row.kind] === 'Sin coincidencia' ? 'Asignado a mano' : kindLabels[row.kind]}${product?.imagePath ? ' · reemplaza la actual' : ''}`
                            ))}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 sm:w-72">
                      <SimpleSelect
                        aria-label={`Producto para ${row.file.name}`}
                        value={row.productId ?? 'none'}
                        onChange={(value) => update(row.key, { productId: value && value !== 'none' ? value : null, status: row.status === 'error' ? 'ready' : row.status })}
                        options={productOptions}
                        disabled={running || row.status === 'done' || row.status === 'uploading'}
                        className="min-w-0 flex-1"
                      />
                      <Button variant="ghost" size="icon-sm" onClick={() => removeRow(row.key)} disabled={running} aria-label={`Quitar ${row.file.name}`} title="Quitar">
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)} disabled={running}>
            {done > 0 ? 'Cerrar' : 'Cancelar'}
          </Button>
          <Button onClick={() => void start()} disabled={running || pendingRows.length === 0 || targets.isLoading}>
            {running ? <Loader2 className="animate-spin" /> : <Upload />}
            {running ? 'Subiendo…' : `Subir ${pendingRows.length} imagen(es)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
