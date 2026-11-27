
export interface IPostReportReq {
    name: string
    description: string
    url: string
    module: string
    directnavigate?: boolean
}

export interface IPatchReportReq {
    name?: string
    description?: string | null
    url?: string
    module?: string
    directnavigate?: boolean
}
