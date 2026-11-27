import { useForm } from "react-hook-form"
import { useCatalogStore, type Report } from "@/store/catalog-store"
import type { IPostReportReq } from "@/core/reports/domain/upload-report"

interface Props {
  moduleId: string
  onSuccess: () => void
  initialData?: Report
}

export function UploadReportForm({ moduleId, onSuccess, initialData }: Props) {
  const uploadReport = useCatalogStore((state) => state.uploadReport)
  const updateReport = useCatalogStore((state) => state.updateReport)
  const isCreating = useCatalogStore((state) => state.isLoadingReports)
  const isSaving = useCatalogStore((state) => state.isUpdatingReports)
  const storeError = useCatalogStore((state) => state.error)
  const clearError = useCatalogStore((state) => state.clearError)

  const isEdit = Boolean(initialData)
  const isLoading = isEdit ? isSaving : isCreating

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IPostReportReq>({
    defaultValues: {
      name: initialData?.title ?? "",
      description: initialData?.description ?? "",
      url: initialData?.url ?? "",
      module: initialData?.moduleId ?? moduleId,
      directnavigate: initialData?.directNavigate ?? false,
    },
  })

  const onSubmit = async (data: IPostReportReq) => {
    clearError()
    if (initialData) {
      await updateReport(initialData.id, { ...data, module: initialData.moduleId })
    } else {
      await uploadReport({ ...data, module: moduleId })
    }
    if (!useCatalogStore.getState().error) {
      if (!isEdit) reset()
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {/* Name */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground" htmlFor="rep-name">
          Nombre <span className="text-[var(--danger)]">*</span>
        </label>
        <input
          id="rep-name"
          type="text"
          placeholder="Ej. Reporte Mensual de Ventas"
          className={`w-full rounded-xl border bg-surface-secondary px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-[var(--sena-green)] focus:ring-1 focus:ring-[var(--sena-green)] ${
            errors.name ? "border-[var(--danger)]" : "border-border"
          }`}
          {...register("name", { required: "El nombre es obligatorio" })}
        />
        {errors.name && (
          <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
        )}
      </div>

      {/* Description */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground" htmlFor="rep-desc">
          Descripción <span className="text-[var(--danger)]">*</span>
        </label>
        <textarea
          id="rep-desc"
          rows={3}
          placeholder="Breve descripción del reporte"
          className={`w-full resize-none rounded-xl border bg-surface-secondary px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-[var(--sena-green)] focus:ring-1 focus:ring-[var(--sena-green)] ${
            errors.description ? "border-[var(--danger)]" : "border-border"
          }`}
          {...register("description", { required: "La descripción es obligatoria" })}
        />
        {errors.description && (
          <p className="text-xs text-[var(--danger)]">{errors.description.message}</p>
        )}
      </div>

      {/* URL */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground" htmlFor="rep-url">
          URL del reporte <span className="text-[var(--danger)]">*</span>
        </label>
        <input
          id="rep-url"
          type="url"
          placeholder="https://app.powerbi.com/..."
          className={`w-full rounded-xl border bg-surface-secondary px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-[var(--sena-green)] focus:ring-1 focus:ring-[var(--sena-green)] ${
            errors.url ? "border-[var(--danger)]" : "border-border"
          }`}
          {...register("url", {
            required: "La URL es obligatoria",
            pattern: {
              value: /^https?:\/\/.+/,
              message: "Debe ser una URL válida (https://...)",
            },
          })}
        />
        {errors.url && (
          <p className="text-xs text-[var(--danger)]">{errors.url.message}</p>
        )}
      </div>

      {/* Direct navigate */}
      <div className="flex items-center gap-3">
        <input
          id="rep-direct"
          type="checkbox"
          className="h-4 w-4 rounded border-border accent-[var(--sena-green)]"
          {...register("directnavigate")}
        />
        <label className="text-sm text-foreground" htmlFor="rep-direct">
          Navegación directa — al hacer clic abre el enlace en una nueva pestaña en lugar de incrustarlo
        </label>
      </div>

      {/* Store-level error */}
      {storeError && (
        <p className="rounded-lg bg-[var(--danger)]/10 px-3 py-2 text-sm text-[var(--danger)]">
          {storeError}
        </p>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={() => { reset(); clearError() }}
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-secondary"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-xl bg-[var(--sena-green)] px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-60 hover:opacity-90"
        >
          {isLoading ? "Guardando…" : isEdit ? "Guardar cambios" : "Subir reporte"}
        </button>
      </div>
    </form>
  )
}
