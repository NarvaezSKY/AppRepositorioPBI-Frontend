import axiosInstance from "@/config/axios/instance"
import type { IReportsRepository } from "../domain/reports.repository"

const getReports: IReportsRepository["getReports"] = async (params = { limit: 100 }) => {
  const response = await axiosInstance.get("/reports", { params })
  return response.data
}

const getReportById: IReportsRepository["getReportById"] = async (id) => {
  const response = await axiosInstance.get(`/reports/${id}`)
  return response.data
}

const uploadReport: IReportsRepository["uploadReport"] = async (data) => {
  const response = await axiosInstance.post("/reports", data)
  return response.data
}

const updateReport: IReportsRepository["updateReport"] = async (id, data) => {
  const response = await axiosInstance.patch(`/reports/${id}`, data)
  return response.data
}

const deleteReport: IReportsRepository["deleteReport"] = async (id) => {
  await axiosInstance.delete(`/reports/${id}`)
}

export const reportsRepository: IReportsRepository = {
  getReports,
  getReportById,
  uploadReport,
  updateReport,
  deleteReport
}
