import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'sessao.create': { paramsTuple?: []; params?: {} }
    'sessao.store': { paramsTuple?: []; params?: {} }
    'sessao.destroy': { paramsTuple?: []; params?: {} }
    'painel.index': { paramsTuple?: []; params?: {} }
    'produtos.index': { paramsTuple?: []; params?: {} }
    'produtos.store': { paramsTuple?: []; params?: {} }
    'produtos.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'produtos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'produtos.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'usuarios.index': { paramsTuple?: []; params?: {} }
    'usuarios.store': { paramsTuple?: []; params?: {} }
    'usuarios.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'sessao.create': { paramsTuple?: []; params?: {} }
    'painel.index': { paramsTuple?: []; params?: {} }
    'produtos.index': { paramsTuple?: []; params?: {} }
    'produtos.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'usuarios.index': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'sessao.create': { paramsTuple?: []; params?: {} }
    'painel.index': { paramsTuple?: []; params?: {} }
    'produtos.index': { paramsTuple?: []; params?: {} }
    'produtos.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'usuarios.index': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'sessao.store': { paramsTuple?: []; params?: {} }
    'sessao.destroy': { paramsTuple?: []; params?: {} }
    'produtos.store': { paramsTuple?: []; params?: {} }
    'usuarios.store': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'produtos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'produtos.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'usuarios.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}