import type { IReportsRepository } from "../domain/reports.repository"

export const getReportsUseCase = (repository: IReportsRepository) => {
  return repository.getReports
}

export const getReportByIdUseCase = (repository: IReportsRepository) => {
  return repository.getReportById
}


export const uploadReportUseCase = (repository: IReportsRepository) => {
  return repository.uploadReport
}

export const updateReportUseCase = (repository: IReportsRepository) => {
  return repository.updateReport
}

export const deleteReportUseCase = (repository: IReportsRepository) => {
  return repository.deleteReport
}