export interface ArchitectureWorkspace {
  root: string
  source?: string
}

export interface ArchitectureFiles {
  files?: string[]
  exclude?: string[]
}

export interface ArchitectureScope extends ArchitectureFiles {
  role: string
  workspace: string
  files: string[]
}

export interface ArchitectureSelector extends ArchitectureFiles {
  workspace?: string
  role?: string
}

export type ArchitectureLevel = 'off' | 'warn' | 'error'

export interface ArchitecturePolicyBase {
  id: string
  from: ArchitectureSelector
  level: ArchitectureLevel
}

export type ArchitecturePolicy = ArchitecturePolicyBase & (
  | { rule: 'boundaries-workspaces'; options?: never }
  | { rule: 'no-import-from-role'; options: { target: string } }
)

export interface ArchitectureOptions {
  root: string
  workspaces: Record<string, ArchitectureWorkspace>
  scopes?: ArchitectureScope[]
  rules?: ArchitecturePolicy[]
}

export interface ArchitectureRuleOptions {
  architecture: ArchitectureOptions
  level: Exclude<ArchitectureLevel, 'off'>
}

export type ArchitectureMatchedScope = ArchitectureScope & { index: number }

export interface ArchitectureFile {
  path: string
  workspace: string | undefined
  source: string | undefined
  scopes: ArchitectureMatchedScope[]
}
