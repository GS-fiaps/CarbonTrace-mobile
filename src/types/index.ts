// ─────────────────────────────────────────────
//  ENUMS
// ─────────────────────────────────────────────

export type TipoUsuario    = 'ADMIN' | 'ANALISTA' | 'FISCAL';
export type TipoOrgao      = 'FEDERAL' | 'ESTADUAL' | 'MUNICIPAL' | 'ONG';
export type StatusAlerta   = 'NORMAL' | 'ATENCAO' | 'CRITICO' | 'EMERGENCIA';
export type NivelCriticidade = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
export type StatusNotificacao = 'PENDENTE' | 'ENVIADO' | 'CONFIRMADO' | 'FALHA';

// ─────────────────────────────────────────────
//  RESPONSES (espelham os DTOs Java)
// ─────────────────────────────────────────────

export interface EstadoResponse {
  idEstado: number;
  nome:     string;
  sigla:    string;
}

export interface SateliteResponse {
  idSatelite:    number;
  nome:          string;
  agencia:       string;
  altitudeKm:    number;
  anoLancamento: number;
}

export interface UsuarioResponse {
  idUsuario:    number;
  nome:         string;
  email:        string;
  senha:        string;
  tipoUsuario:  TipoUsuario;
  dataCadastro: string;
}

export interface RegiaoResponse {
  idRegiao:    number;
  nome:        string;
  latitude:    number;
  longitude:   number;
  areaKm2:     number;
  estadoId:    number;
  estadoNome:  string;
  estadoSigla: string;
}

export interface OrgaoAmbientalResponse {
  idOrgao:     number;
  nome:        string;
  tipo:        TipoOrgao;
  emailContato: string;
  estadoId:    number;
  estadoNome:  string;
  estadoSigla: string;
}

export interface ImagemSatelitalResponse {
  idImagem:        number;
  dataCaptura:     string;
  resolucaoMetros: number;
  urlImagem:       string;
  regiaoId:        number;
  regiaoNome:      string;
  sateliteId:      number;
  sateliteNome:    string;
  sateliteAgencia: string;
}

export interface AnaliseResponse {
  idAnalise:          number;
  dataAnalise:        string;
  areaDesmatadaKm2:   number;
  percentualVariacao: number;
  statusAlerta:       StatusAlerta;
  imagemSatelitalId:  number;
  dataCapturaImagem:  string;
  urlImagem:          string;
  regiaoId:           number;
  regiaoNome:         string;
  sateliteId:         number;
  sateliteNome:       string;
}

export interface AlertaResponse {
  idAlerta:           number;
  dataEmissao:        string;
  nivelCriticidade:   NivelCriticidade;
  descricao:          string;
  analiseId:          number;
  dataAnalise:        string;
  areaDesmatadaKm2:   number;
  percentualVariacao: number;
  statusAlerta:       StatusAlerta;
}

export interface OcorrenciaResponse {
  idOcorrencia:    number;
  dataOcorrencia:  string;
  descricao:       string;
  areaEstimadaKm2: number;
  regiaoId:        number;
  regiaoNome:      string;
  usuarioId:       number;
  usuarioNome:     string;
  usuarioEmail:    string;
}

export interface RelatorioResponse {
  idRelatorio:   number;
  dataGeracao:   string;
  titulo:        string;
  periodoInicio: string;
  periodoFim:    string;
  usuarioId:     number;
  usuarioNome:   string;
  usuarioEmail:  string;
}

export interface AlertaOrgaoResponse {
  alertaId:         number;
  dataEmissaoAlerta: string;
  nivelCriticidade: NivelCriticidade;
  descricaoAlerta:  string;
  orgaoAmbientalId: number;
  nomeOrgao:        string;
  tipoOrgao:        TipoOrgao;
  emailContato:     string;
  dataNotificacao:  string;
  statusNotificacao: StatusNotificacao;
}

// ─────────────────────────────────────────────
//  WRAPPER HATEOAS
//  A API Java usa Spring HATEOAS — listas vêm
//  dentro de _embedded.<recurso>List
// ─────────────────────────────────────────────

export interface HateoasCollection<T> {
  _embedded?: {
    [key: string]: T[];
  };
  _links: {
    self: { href: string };
  };
}

export interface HateoasItem<T> extends Record<string, unknown> {
  _links: {
    self: { href: string };
  };
}