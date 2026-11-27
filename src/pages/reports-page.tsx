import { useEffect, useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { Card } from "@heroui/react"
import { ExternalLink, FileBarChart, Pencil, Plus, Trash2 } from "lucide-react"
import { Breadcrumbs } from "../components/breadcrumbs"
import { getModuleIcon } from "@/presentation/icons/module-icons"
import { useAuth } from "../context/auth-context"
import { useCatalogStore, type Report } from "@/store/catalog-store"
import { UploadModal } from "@/components/upload-modal"
import { UploadReportForm } from "@/components/upload-report-form"

export function ReportsPage() {
  const { moduleId } = useParams<{ moduleId: string }>()
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const modules = useCatalogStore((state) => state.modules)
  const modulesLoaded = useCatalogStore((state) => state.modulesLoaded)
  const reportsByModule = useCatalogStore((state) => state.reportsByModule)
  const reportsLoadedByModule = useCatalogStore((state) => state.reportsLoadedByModule)
  const isLoadingModules = useCatalogStore((state) => state.isLoadingModules)
  const isLoadingReports = useCatalogStore((state) => state.isLoadingReports)
  const isUpdatingReports = useCatalogStore((state) => state.isUpdatingReports)
  const error = useCatalogStore((state) => state.error)
  const loadModules = useCatalogStore((state) => state.loadModules)
  const loadReportsByModule = useCatalogStore((state) => state.loadReportsByModule)
  const deleteReport = useCatalogStore((state) => state.deleteReport)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingReport, setEditingReport] = useState<Report | null>(null)

  useEffect(() => {
    if (!modulesLoaded) {
      void loadModules()
    }
  }, [loadModules, modulesLoaded])

  useEffect(() => {
    if (moduleId && !reportsLoadedByModule[moduleId]) {
      void loadReportsByModule(moduleId)
    }
  }, [loadReportsByModule, moduleId, reportsLoadedByModule])

  if (!moduleId) return <Navigate to="/modulos" replace />

  const mod = modules.find((item) => item.id === moduleId)

  if (modulesLoaded && !mod) return <Navigate to="/modulos" replace />

  if (!mod) {
    return <p className="text-sm text-muted">Cargando módulo...</p>
  }

  const Icon = getModuleIcon(mod.id)
  const moduleReports = reportsByModule[mod.id] ?? []

  const closeModal = () => {
    setModalOpen(false)
    setEditingReport(null)
  }

  const handleDelete = async (report: Report) => {
    const confirmed = window.confirm(
      `¿Eliminar el reporte "${report.title}"? Esta acción no se puede deshacer.`,
    )
    if (!confirmed) return
    await deleteReport(report.id)
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: "Módulos", to: "/modulos" }, { label: mod.title }]} />

      <header className="mb-8 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--sena-green)]/12 text-[var(--sena-green)]">
            <Icon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-balance text-3xl font-extrabold tracking-tight">
              {mod.title}
            </h1>
            <p className="mt-2 max-w-2xl text-pretty text-muted">{mod.description}</p>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--sena-green)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Nuevo reporte
          </button>
        )}
      </header>

      <UploadModal
        open={modalOpen || Boolean(editingReport)}
        onClose={closeModal}
        title={editingReport ? "Editar reporte" : "Subir reporte"}
      >
        <UploadReportForm
          key={editingReport?.id ?? "new"}
          moduleId={mod.id}
          initialData={editingReport ?? undefined}
          onSuccess={closeModal}
        />
      </UploadModal>

      {error && (
        <p className="mb-4 rounded-lg bg-[var(--danger)]/10 px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      {(isLoadingModules || isLoadingReports) && moduleReports.length === 0 ? (
        <p className="text-sm text-muted">Cargando reportes...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {moduleReports.map((report) => {
            const cardContent = (
              <Card className="h-full border border-border transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--sena-green)]/50 group-hover:shadow-lg">
                <Card.Content className="flex h-full items-start gap-4 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-[var(--sena-green)]">
                    <FileBarChart className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <h2 className="pr-16 text-base font-bold tracking-tight">
                      {report.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {report.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Power BI
                    </span>
                  </div>
                </Card.Content>
              </Card>
            )

            const actions = isAdmin && (
              <div className="absolute right-3 top-3 z-10 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <button
                  type="button"
                  aria-label={`Editar ${report.title}`}
                  title="Editar reporte"
                  disabled={isUpdatingReports}
                  onClick={() => setEditingReport(report)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-[var(--sena-green)] hover:text-[var(--sena-green)] disabled:opacity-50"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Eliminar ${report.title}`}
                  title="Eliminar reporte"
                  disabled={isUpdatingReports}
                  onClick={() => void handleDelete(report)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)] disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )

            const wrapperClass =
              "group relative rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--sena-green)]"

            if (report.directNavigate) {
              return (
                <div key={report.id} className={wrapperClass}>
                  <a
                    href={report.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-full"
                  >
                    {cardContent}
                  </a>
                  {actions}
                </div>
              )
            }

            return (
              <div key={report.id} className={wrapperClass}>
                <Link
                  to={`/modulos/${mod.id}/reportes/${report.id}`}
                  className="block h-full"
                >
                  {cardContent}
                </Link>
                {actions}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
