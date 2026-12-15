import type { NamingCaptureOptions } from './naming.types.ts'
import type { ESTree } from '@oxlint/plugins'

export interface BoundariesOptions {
  web: string[]
  backend: string[]
  packages: string | string[]
  roles?: string[]
  surfaces?: string[]
  services?: string[]
  portable?: boolean | string
  conventions?: BoundariesConventions
  backendPackages: string[]
  appPackages: string[]
  aliases: Record<string, string>
  entrypoints: string[]
  uiPackages?: string[]
}

export interface BoundariesConventions {
  services?: string
  registry?: string
  types?: string
  lib?: string
  contracts?: string[]
  implementations?: string[]
  implementationFolders?: string[]
  operations?: string[]
  operationFolders?: string[]
  domainFiles?: string[]
  clients?: string[]
}

export interface BoundariesImport {
  options: BoundariesOptions
  file: string
  source: string
  target: string
  typeOnly: boolean
  reExport: boolean
  roots: string[]
  owner?: string
  web?: string
  backendImport: boolean
}

export interface BoundariesRuntimeConventions {
  server?: string[]
  rsc?: string[]
  actions?: string[]
  client?: string[]
  clientOnly?: string[]
  hooks?: string[]
  shared?: string[]
  lib?: string
}

export interface BoundariesNextOptions extends Partial<Pick<BoundariesOptions, 'web' | 'backend' | 'aliases' | 'backendPackages'>> {
  conventions?: BoundariesRuntimeConventions
  server?: string[]
  client?: string[]
  dynamic?: string[]
  serverPackages?: string[]
  clientPackages?: string[]
  hookPackages?: string[]
  publicEnv?: string
  serverHooks?: string[]
}

export interface BoundariesTanstackOptions extends BoundariesNextOptions {
  rpc?: string[]
  startPackages?: string[]
  renderers?: string[]
  rscPackages?: string[]
}

export type BoundariesIdentifier = Extract<ESTree.Node, { type: 'Identifier' }>

export type BoundariesSide = 'server' | 'client'

export interface BoundariesTanstackImport {
  node: BoundariesIdentifier
  name: string
}

export interface BoundariesTanstackBoundary {
  start: number
  end: number
  side: BoundariesSide
  kind: string
}

export interface BoundariesTokenOwnerRestriction {
  token?: string
  member?: string
  allow?: string[]
  patterns?: string[]
  message?: string
}

export interface BoundariesTokenOwnerOptions extends BoundariesTokenOwnerRestriction {
  restrictions?: BoundariesTokenOwnerRestriction[]
}

export interface BoundariesTokenOwnerTarget {
  kind: 'token' | 'member'
  value: string
  message?: string
}

export interface BoundariesRpcDatabaseOptions {
  message?: string
  methods?: string[]
}

export interface BoundariesDenyOnly {
  imports?: string | string[]
  calls?: string | string[]
  in: string | string[]
  message?: string
}

export interface BoundariesDenyOptions extends NamingCaptureOptions {
  imports?: Record<string, string>
  calls?: Record<string, string>
  only?: BoundariesDenyOnly[]
}

export interface BoundariesWorkspacesOptions {
  roots: string[]
}
