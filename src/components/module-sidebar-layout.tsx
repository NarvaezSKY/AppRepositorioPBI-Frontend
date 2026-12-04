import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useParams } from "react-router-dom";
import { ChevronDown, ChevronRight, FileBarChart, LayoutGrid } from "lucide-react";
import { useCatalogStore } from "@/store/catalog-store";
import { getModuleIcon } from "@/presentation/icons/module-icons";

export function ModuleSidebarLayout() {
  const { moduleId, reportId } = useParams<{ moduleId: string; reportId: string }>();
  const modules = useCatalogStore((state) => state.modules);
  const modulesLoaded = useCatalogStore((state) => state.modulesLoaded);
  const reportsByModule = useCatalogStore((state) => state.reportsByModule);
  const reportsLoadedByModule = useCatalogStore((state) => state.reportsLoadedByModule);
  const isLoadingReports = useCatalogStore((state) => state.isLoadingReports);
  const loadModules = useCatalogStore((state) => state.loadModules);
  const loadReportsByModule = useCatalogStore((state) => state.loadReportsByModule);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [isScrolling, setIsScrolling] = useState(false);
  const autoExpandedFor = useRef<string | null>(null);
  const scrollTimeout = useRef<number | null>(null);

  const handleScroll = () => {
    setIsScrolling(true);
    if (scrollTimeout.current) window.clearTimeout(scrollTimeout.current);
    scrollTimeout.current = window.setTimeout(() => setIsScrolling(false), 700);
  };

  useEffect(() => {
    return () => {
      if (scrollTimeout.current) window.clearTimeout(scrollTimeout.current);
    };
  }, []);

  useEffect(() => {
    if (!modulesLoaded) {
      void loadModules();
    }
  }, [loadModules, modulesLoaded]);

  useEffect(() => {
    if (moduleId && autoExpandedFor.current !== moduleId) {
      autoExpandedFor.current = moduleId;
      setExpanded((prev) => ({ ...prev, [moduleId]: true }));
    }
  }, [moduleId]);

  useEffect(() => {
    if (moduleId && !reportsLoadedByModule[moduleId]) {
      void loadReportsByModule(moduleId);
    }
  }, [moduleId, loadReportsByModule, reportsLoadedByModule]);

  const toggleModule = (id: string) => {
    setExpanded((prev) => {
      const nextOpen = !prev[id];
      if (nextOpen && !reportsLoadedByModule[id]) {
        void loadReportsByModule(id);
      }
      return { ...prev, [id]: nextOpen };
    });
  };

  return (
    <div className="flex gap-6">
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col rounded-2xl border border-border bg-surface p-3">
          <div className="mb-2 shrink-0 px-2 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Módulos
          </div>
          <nav
            aria-label="Navegación de módulos y reportes"
            onScroll={handleScroll}
            className={`sidebar-scroll min-h-0 flex-1 space-y-1 overflow-y-auto ${
              isScrolling ? "is-scrolling" : ""
            }`}
          >
            {modules.map((mod) => {
              const Icon = getModuleIcon(mod.id);
              const isActiveModule = mod.id === moduleId;
              const isOpen = !!expanded[mod.id];
              const reports = reportsByModule[mod.id] ?? [];
              const loaded = !!reportsLoadedByModule[mod.id];

              return (
                <div key={mod.id}>
                  <div
                    className={`flex items-center gap-1 rounded-xl px-2 py-1.5 transition-colors ${
                      isActiveModule ? "bg-[var(--sena-green)]/10" : "hover:bg-surface-secondary"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      aria-label={isOpen ? `Contraer ${mod.title}` : `Expandir ${mod.title}`}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted hover:text-foreground"
                    >
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                    <Link
                      to={`/modulos/${mod.id}`}
                      className={`group/mod relative flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1 text-sm font-medium ${
                        isActiveModule ? "text-[var(--sena-green)]" : "text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{mod.title}</span>
                      <span className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background opacity-0 shadow-sm transition-opacity group-hover/mod:opacity-100">
                        Ir al módulo
                      </span>
                    </Link>
                  </div>

                  {isOpen && (
                    <div className="ml-4 mt-1 space-y-0.5 border-l border-border pl-3">
                      {!loaded && isLoadingReports ? (
                        <p className="px-2 py-1.5 text-xs text-muted">Cargando...</p>
                      ) : reports.length === 0 ? (
                        <p className="px-2 py-1.5 text-xs text-muted">Sin reportes</p>
                      ) : (
                        reports.map((report) => {
                          const isActiveReport = report.id === reportId;
                          return (
                            <Link
                              key={report.id}
                              to={`/modulos/${mod.id}/reportes/${report.id}`}
                              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                                isActiveReport
                                  ? "bg-[var(--sena-green)]/12 font-medium text-[var(--sena-green)]"
                                  : "text-muted hover:bg-surface-secondary hover:text-foreground"
                              }`}
                            >
                              <FileBarChart className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{report.title}</span>
                            </Link>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {modulesLoaded && modules.length === 0 && (
              <p className="px-2 py-2 text-sm text-muted">No hay módulos.</p>
            )}
          </nav>
          <div className="mt-3 shrink-0 border-t border-border pt-3">
            <Link
              to="/modulos"
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
            >
              <LayoutGrid className="h-4 w-4" />
              Ver todos los módulos
            </Link>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
