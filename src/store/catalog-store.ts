import { create } from "zustand"
import {
  getModulesUseCase,
  getModuleByIdUseCase,
  uploadModuleUseCase,
  updateModuleUseCase,
  deleteModuleUseCase,
} from "@/core/modules/application/modules.use-cases"
import { modulesRepository } from "@/core/modules/infrastructure/modules.repository"
import {
  getReportsUseCase,
  getReportByIdUseCase,
  uploadReportUseCase,
  updateReportUseCase,
  deleteReportUseCase,
} from "@/core/reports/application/reports.use-cases"
import { reportsRepository } from "@/core/reports/infrastructure/reports.repository"
import type { IModule } from "@/core/modules/domain/get-modules/get-modules.res"
import type { IReport } from "@/core/reports/domain/get-reports/get-reports.res"
import { getErrorMessage } from "@/core/shared/errors/get-error-message"
import type { IPostModuleReq, IPatchModuleReq } from "@/core/modules/domain/upload-modules"
import type { IPostReportReq, IPatchReportReq } from "@/core/reports/domain/upload-report"

// ── View models (mapeados desde los DTOs del backend) ───────────────────────
export interface Module {
  id: string
  title: string
  description: string
  visibleToRoles?: string[]
  reportCount: number
}

export interface Report {
  id: string
  moduleId: string
  title: string
  description: string
  url: string
  directNavigate: boolean
}

// ── Mappers ─────────────────────────────────────────────────────────────────
function toModule(dto: IModule): Module {
  return {
    id: dto._id,
    title: dto.name,
    description: dto.description,
    visibleToRoles: dto.visibleToRoles,
    reportCount: dto.reportCount ?? 0,
  }
}

function resolveModuleId(module: IReport["module"]): string {
  return typeof module === "string" ? module : module._id
}

export function toReport(dto: IReport): Report {
  return {
    id: dto._id,
    moduleId: resolveModuleId(dto.module),
    title: dto.name,
    description: dto.description,
    url: dto.url,
    directNavigate: dto.directnavigate ?? false,
  }
}

// ── Use cases (instanciados una sola vez) ────────────────────────────────────
const getModules = getModulesUseCase(modulesRepository)
const getReports = getReportsUseCase(reportsRepository)
const getReportById = getReportByIdUseCase(reportsRepository)
const uploadReport = uploadReportUseCase(reportsRepository)
const uploadModule = uploadModuleUseCase(modulesRepository)
const getModuleById = getModuleByIdUseCase(modulesRepository)
const updateModuleApi = updateModuleUseCase(modulesRepository)
const deleteModuleApi = deleteModuleUseCase(modulesRepository)
const updateReportApi = updateReportUseCase(reportsRepository)
const deleteReportApi = deleteReportUseCase(reportsRepository)

// ── Store ────────────────────────────────────────────────────────────────────
interface CatalogState {
  modules: Module[]
  reportsByModule: Record<string, Report[]>
  reportById: Record<string, Report>
  globalReports: Report[]
  modulesLoaded: boolean
  reportsLoadedByModule: Record<string, boolean>
  isLoadingModules: boolean
  isLoadingReports: boolean
  isSearchingGlobalReports: boolean
  isUpdatingModules: boolean
  isUpdatingReports: boolean
  error: string | null
  loadModules: (search?: string) => Promise<void>
  loadReportsByModule: (moduleId: string, search?: string) => Promise<void>
  loadGlobalReports: (search: string) => Promise<void>
  loadReportById: (reportId: string) => Promise<void>
  uploadReport: (data: IPostReportReq) => Promise<void>
  uploadModule: (data: IPostModuleReq) => Promise<void>
  updateModule: (id: string, data: IPatchModuleReq) => Promise<void>
  deleteModule: (id: string) => Promise<void>
  updateReport: (id: string, data: IPatchReportReq) => Promise<void>
  deleteReport: (id: string) => Promise<void>
  clearError: () => void
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  modules: [],
  reportsByModule: {},
  reportById: {},
  globalReports: [],
  modulesLoaded: false,
  reportsLoadedByModule: {},
  isLoadingModules: false,
  isLoadingReports: false,
  isSearchingGlobalReports: false,
  isUpdatingModules: false,
  isUpdatingReports: false,
  error: null,

  loadModules: async (search?: string) => {
    const normalizedSearch = search?.trim()
    if (get().isLoadingModules && !normalizedSearch) return
    set({ isLoadingModules: true, error: null })
    try {
      const res = await getModules({
        limit: 100,
        ...(normalizedSearch ? { search: normalizedSearch } : {}),
      })
      set({
        modules: res.modules.map(toModule),
        modulesLoaded: !normalizedSearch,
        isLoadingModules: false,
      })
    } catch (error) {
      set({
        isLoadingModules: false,
        error: getErrorMessage(error, "No fue posible cargar los módulos"),
      })
    }
  },

  loadReportsByModule: async (moduleId: string, search?: string) => {
    if (!moduleId) return
    const normalizedSearch = search?.trim()
    if (get().isLoadingReports && !normalizedSearch) return
    set({ isLoadingReports: true, error: null })
    try {
      const res = await getReports({
        limit: 100,
        moduleId,
        ...(normalizedSearch ? { search: normalizedSearch } : {}),
      })
      const reports = res.reports.map(toReport)

      set((state) => ({
        reportsByModule: { ...state.reportsByModule, [moduleId]: reports },
        reportById: reports.reduce<Record<string, Report>>(
          (acc, r) => ({ ...acc, [r.id]: r }),
          { ...state.reportById },
        ),
        reportsLoadedByModule: {
          ...state.reportsLoadedByModule,
          [moduleId]: !normalizedSearch,
        },
        isLoadingReports: false,
      }))
    } catch (error) {
      set({
        isLoadingReports: false,
        error: getErrorMessage(error, "No fue posible cargar los reportes"),
      })
    }
  },

  loadGlobalReports: async (search: string) => {
    const normalizedSearch = search.trim()
    if (!normalizedSearch) {
      set({ globalReports: [], isSearchingGlobalReports: false })
      return
    }
    set({ isSearchingGlobalReports: true, error: null })
    try {
      const res = await getReports({ limit: 100, search: normalizedSearch })
      set({
        globalReports: res.reports.map(toReport),
        isSearchingGlobalReports: false,
      })
    } catch (error) {
      set({
        isSearchingGlobalReports: false,
        error: getErrorMessage(error, "No fue posible buscar reportes"),
      })
    }
  },

  loadReportById: async (reportId: string) => {
    if (!reportId || get().isLoadingReports || get().reportById[reportId]) return
    set({ isLoadingReports: true, error: null })
    try {
      const dto = await getReportById(reportId)
      const report = toReport(dto)

      set((state) => ({
        reportById: { ...state.reportById, [report.id]: report },
        reportsByModule: {
          ...state.reportsByModule,
          [report.moduleId]: [
            ...(state.reportsByModule[report.moduleId] ?? []).filter(
              (item) => item.id !== report.id,
            ),
            report,
          ],
        },
        isLoadingReports: false,
      }))
    } catch (error) {
      set({
        isLoadingReports: false,
        error: getErrorMessage(error, "No fue posible cargar el reporte"),
      })
    }
  },

  uploadReport: async (data: IPostReportReq) => {
    if (get().isLoadingReports) return
    set({ isLoadingReports: true, error: null })
    try {
      const res = await uploadReport(data)
      set((state) => ({
        reportById: { ...state.reportById, [res._id]: toReport(res) },
        reportsByModule: {
          ...state.reportsByModule,
          [res.module]: [...(state.reportsByModule[res.module] ?? []), toReport(res)],
        },
        isLoadingReports: false,
      }))
    } catch (error) {
      set({
        isLoadingReports: false,
        error: getErrorMessage(error, "No fue posible cargar el reporte"),
      })
    }
  },

  uploadModule: async (data: IPostModuleReq) => {
    if (get().isLoadingModules) return
    set({ isLoadingModules: true, error: null })
    try {
      const res = await uploadModule(data)
      const newModule: Module = {
        id: res._id,
        title: res.name,
        description: res.description,
        visibleToRoles: res.visibleToRoles,
        reportCount: 0,
      }
      set((state) => ({
        modules: [...state.modules, newModule],
        modulesLoaded: true,
        isLoadingModules: false,
      }))
    } catch (error) {
      set({
        isLoadingModules: false,
        error: getErrorMessage(error, "No fue posible cargar el módulo"),
      })
    }
  },

  updateModule: async (id, data) => {
    if (get().isUpdatingModules) return
    set({ isUpdatingModules: true, error: null })
    try {
      const res = await updateModuleApi(id, data)
      set((state) => {
        const previous = state.modules.find((item) => item.id === id)
        const updated: Module = {
          id: res._id,
          title: res.name,
          description: res.description,
          visibleToRoles: res.visibleToRoles ?? previous?.visibleToRoles,
          reportCount: res.reportCount ?? previous?.reportCount ?? 0,
        }
        return {
          modules: state.modules.map((item) => (item.id === id ? updated : item)),
          isUpdatingModules: false,
        }
      })
    } catch (error) {
      set({
        isUpdatingModules: false,
        error: getErrorMessage(error, "No fue posible actualizar el módulo"),
      })
    }
  },

  deleteModule: async (id) => {
    if (get().isUpdatingModules) return
    set({ isUpdatingModules: true, error: null })
    try {
      await deleteModuleApi(id)
      set((state) => {
        const reportsByModule = { ...state.reportsByModule }
        delete reportsByModule[id]
        const reportById = Object.fromEntries(
          Object.entries(state.reportById).filter(([, report]) => report.moduleId !== id),
        )
        return {
          modules: state.modules.filter((item) => item.id !== id),
          reportsByModule,
          reportById,
          isUpdatingModules: false,
        }
      })
    } catch (error) {
      set({
        isUpdatingModules: false,
        error: getErrorMessage(error, "No fue posible eliminar el módulo"),
      })
    }
  },

  updateReport: async (id, data) => {
    if (get().isUpdatingReports) return
    set({ isUpdatingReports: true, error: null })
    try {
      const res = await updateReportApi(id, data)
      const updated = toReport(res)
      const previousModuleId = get().reportById[id]?.moduleId
      set((state) => {
        const reportsByModule = { ...state.reportsByModule }
        if (previousModuleId && previousModuleId !== updated.moduleId) {
          reportsByModule[previousModuleId] = (reportsByModule[previousModuleId] ?? []).filter(
            (item) => item.id !== id,
          )
        }
        reportsByModule[updated.moduleId] = [
          ...(reportsByModule[updated.moduleId] ?? []).filter((item) => item.id !== id),
          updated,
        ]
        return {
          reportById: { ...state.reportById, [id]: updated },
          reportsByModule,
          isUpdatingReports: false,
        }
      })
      if (previousModuleId && previousModuleId !== updated.moduleId) {
        void get().loadModules()
      }
    } catch (error) {
      set({
        isUpdatingReports: false,
        error: getErrorMessage(error, "No fue posible actualizar el reporte"),
      })
    }
  },

  deleteReport: async (id) => {
    if (get().isUpdatingReports) return
    set({ isUpdatingReports: true, error: null })
    try {
      await deleteReportApi(id)
      const deleted = get().reportById[id]
      set((state) => {
        const reportById = { ...state.reportById }
        delete reportById[id]
        const reportsByModule = Object.fromEntries(
          Object.entries(state.reportsByModule).map(([moduleId, reports]) => [
            moduleId,
            reports.filter((item) => item.id !== id),
          ]),
        )
        return {
          reportById,
          reportsByModule,
          isUpdatingReports: false,
        }
      })
      if (deleted) void get().loadModules()
    } catch (error) {
      set({
        isUpdatingReports: false,
        error: getErrorMessage(error, "No fue posible eliminar el reporte"),
      })
    }
  },

  clearError: () => set({ error: null }),
}))
