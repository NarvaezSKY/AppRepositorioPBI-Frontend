export interface IPostModuleReq {
  name: string
  description: string
  visibleToRoles?: string[]
}

export type IPatchModuleReq = Partial<IPostModuleReq>
