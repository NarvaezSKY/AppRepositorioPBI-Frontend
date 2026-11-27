import type { IGetReportsRes, IReport } from "./get-reports/get-reports.res"
import type {IPostReportReq, IPostReportRes, IPatchReportReq} from './upload-report'

export interface IReportsRepository {
  getReports: (params?: { page?: number; limit?: number }) => Promise<IGetReportsRes>
  getReportById: (id: string) => Promise<IReport>
  uploadReport: (data: IPostReportReq) => Promise<IPostReportRes>
  updateReport: (id: string, data: IPatchReportReq) => Promise<IReport>
  deleteReport: (id: string) => Promise<void>
}
