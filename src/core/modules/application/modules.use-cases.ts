import type { IModulesRepository } from "../domain/modules.repository"

export const getModulesUseCase = (repository: IModulesRepository) => {
  return repository.getModules
}

export const getModuleByIdUseCase = (repository: IModulesRepository) => {
  return repository.getModuleById
}

export const uploadModuleUseCase = (repository: IModulesRepository) => {
  return repository.uploadModule
}

export const updateModuleUseCase = (repository: IModulesRepository) => {
  return repository.updateModule
}

export const deleteModuleUseCase = (repository: IModulesRepository) => {
  return repository.deleteModule
}