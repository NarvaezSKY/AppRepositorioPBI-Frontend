import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@heroui/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
  const error = useCatalogStore((state) => state.error);
  const loadModules = useCatalogStore((state) => state.loadModules);
  const deleteModule = useCatalogStore((state) => state.deleteModule);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);

  useEffect(() => {
    if (!modulesLoaded) {
      void loadModules();
    }
  }, [loadModules, modulesLoaded]);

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

  return (
    <div>
      <header className="mb-8 flex w-full px-4 py-3 sm:px-6">
        <div className="mb-2 grid-cols-1 gap-4 md:grid-cols-2 justify-between w-full">
          <p className="text-sm font-medium text-[var(--sena-green)]">
            Hola, {user?.username?.split(" ")[0]}
          </p>
          <h1 className="mt-1 text-balance text-3xl font-extrabold tracking-tight">
            Módulos de gestión
          </h1>
          <p className="mt-2 max-w-2xl text-pretty text-muted">
            Selecciona un módulo para ver los reportes de Power BI disponibles.</p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--sena-green)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Nuevo módulo
            </button>
          </div>
        )}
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

      {isLoadingModules && modules.length === 0 ? (
        <p className="text-sm text-muted">Cargando módulos...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
