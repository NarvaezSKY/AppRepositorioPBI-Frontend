import type { IModule } from "./get-modules/get-modules.res"
import type { IGetModulesRes } from "./get-modules/get-modules.res"
import { IPostModuleReq, IPostModuleRes, IPatchModuleReq } from "./upload-modules";

export interface IModulesRepository {
  getModules: (params?: { page?: number; limit?: number; search?: string }) => Promise<IGetModulesRes>
  getModuleById: (id: string) => Promise<IModule>
  uploadModule: (data: IPostModuleReq) => Promise<IPostModuleRes>
  updateModule: (id: string, data: IPatchModuleReq) => Promise<IModule>
  deleteModule: (id: string) => Promise<void>
}
