import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@heroui/react";
import { ExternalLink, FileBarChart, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useAuth } from "../context/auth-context";
import { getModuleIcon } from "@/presentation/icons/module-icons";
import { useCatalogStore, type Module } from "@/store/catalog-store";
import { UploadModal } from "@/components/upload-modal";
import { UploadModuleForm } from "@/components/upload-module-form";

export function ModulesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const modules = useCatalogStore((state) => state.modules);
  const modulesLoaded = useCatalogStore((state) => state.modulesLoaded);
  const isLoadingModules = useCatalogStore((state) => state.isLoadingModules);
  const isUpdatingModules = useCatalogStore((state) => state.isUpdatingModules);
  const globalReports = useCatalogStore((state) => state.globalReports);
  const isSearchingGlobalReports = useCatalogStore((state) => state.isSearchingGlobalReports);
  const error = useCatalogStore((state) => state.error);
  const loadModules = useCatalogStore((state) => state.loadModules);
  const loadGlobalReports = useCatalogStore((state) => state.loadGlobalReports);
  const deleteModule = useCatalogStore((state) => state.deleteModule);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!modulesLoaded) {
      void loadModules();
    }
  }, [loadModules, modulesLoaded]);

  useEffect(() => {
    if (debouncedSearch) {
      void loadGlobalReports(debouncedSearch);
      return;
    }
    void loadGlobalReports("");
  }, [debouncedSearch, loadGlobalReports]);

  const closeModal = () => {
    setModalOpen(false);
    setEditingModule(null);
  };

  const handleDelete = async (mod: Module) => {
    const confirmed = window.confirm(
      `¿Eliminar el módulo "${mod.title}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;
    await deleteModule(mod.id);
  };

  const moduleNameById = new Map(modules.map((m) => [m.id, m.title]));

  return (
    <div>
      <header className="mb-8 w-full px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--sena-green)]">
              Hola, {user?.username?.split(" ")[0]}
            </p>
            <h1 className="mt-1 text-balance text-3xl font-extrabold tracking-tight">
              Módulos de gestión
            </h1>
            <p className="mt-2 max-w-2xl text-pretty text-muted">
              Selecciona un módulo para ver los reportes de Power BI disponibles.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 md:w-auto md:min-w-[320px] md:items-end">
            <div className="relative w-full md:w-96">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar reporte en todos los módulos..."
                aria-label="Buscar reporte"
                className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-[var(--sena-green)]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--sena-green)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Nuevo módulo
              </button>
            )}
          </div>
        </div>
      </header>

      <UploadModal
        open={modalOpen || Boolean(editingModule)}
        onClose={closeModal}
        title={editingModule ? "Editar módulo" : "Crear nuevo módulo"}
      >
        <UploadModuleForm
          key={editingModule?.id ?? "new"}
          initialData={editingModule ?? undefined}
          onSuccess={closeModal}
        />
      </UploadModal>

      {error && (
        <p className="mb-4 rounded-lg bg-[var(--danger)]/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {debouncedSearch ? (
        isSearchingGlobalReports && globalReports.length === 0 ? (
          <p className="text-sm text-muted">Buscando reportes...</p>
        ) : !isSearchingGlobalReports && globalReports.length === 0 ? (
          <p className="text-sm text-muted">
            No se encontraron reportes para "{debouncedSearch}".
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {globalReports.map((report) => {
              const moduleName = moduleNameById.get(report.moduleId) ?? "Módulo";
              const cardContent = (
                <Card className="h-full border border-border transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--sena-green)]/50 group-hover:shadow-lg">
                  <Card.Content className="flex h-full items-start gap-4 p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-[var(--sena-green)]">
                      <FileBarChart className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <p className="mb-1 text-xs font-medium text-[var(--sena-green)]">
                        {moduleName}
                      </p>
                      <h2 className="text-base font-bold tracking-tight">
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
              );

              const wrapperClass =
                "group relative block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--sena-green)]";

              if (report.directNavigate) {
                return (
                  <a
                    key={report.id}
                    href={report.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={wrapperClass}
                  >
                    {cardContent}
                  </a>
                );
              }

              return (
                <Link
                  key={report.id}
                  to={`/modulos/${report.moduleId}/reportes/${report.id}`}
                  className={wrapperClass}
                >
                  {cardContent}
                </Link>
              );
            })}
          </div>
        )
      ) : isLoadingModules && modules.length === 0 ? (
        <p className="text-sm text-muted">Cargando módulos...</p>
      ) : !isLoadingModules && modules.length === 0 ? (
        <p className="text-sm text-muted">No hay módulos disponibles.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {modules.map((mod) => {
            const Icon = getModuleIcon(mod.id);
            return (
              <div key={mod.id} className="group relative">
                <Link
                  to={`/modulos/${mod.id}`}
                  className="block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--sena-green)]"
                >
                  <Card className="h-full border border-border transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--sena-green)]/50 group-hover:shadow-lg">
                    <Card.Content className="flex h-full flex-col gap-4 p-5">
                      <div className="flex items-start justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--sena-green)]/12 text-[var(--sena-green)]">
                          <Icon className="h-5 w-5" />
                        </span>
                      </div>

                      <div className="flex-1">
                        <h2 className="text-lg font-bold tracking-tight">
                          {mod.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {mod.description}
                        </p>
                      </div>

                      <span className="inline-flex w-fit items-center rounded-full bg-surface-secondary px-2.5 py-1 text-xs font-medium text-muted">
                        {mod.reportCount}{" "}
                        {mod.reportCount === 1 ? "reporte" : "reportes"}
                      </span>
                    </Card.Content>
                  </Card>
                </Link>

                {isAdmin && (
                  <div className="absolute right-3 top-3 z-10 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                    <button
                      type="button"
                      aria-label={`Editar ${mod.title}`}
                      title="Editar módulo"
                      disabled={isUpdatingModules}
                      onClick={() => setEditingModule(mod)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-[var(--sena-green)] hover:text-[var(--sena-green)] disabled:opacity-50"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${mod.title}`}
                      title="Eliminar módulo"
                      disabled={isUpdatingModules}
                      onClick={() => void handleDelete(mod)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)] disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
