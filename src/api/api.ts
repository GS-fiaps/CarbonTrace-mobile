import {
  AlertaOrgaoResponse,
  AlertaResponse,
  AnaliseResponse,
  EstadoResponse,
  HateoasCollection,
  ImagemSatelitalResponse,
  OcorrenciaResponse,
  OrgaoAmbientalResponse,
  RegiaoResponse,
  RelatorioResponse,
  SateliteResponse,
  UsuarioResponse,
} from '../types/index';

// ─────────────────────────────────────────────
//  BASE URL
//  URL DO DEPLOY carbontrace-api-production.up.railway.app -> Lembrar de IMPLEMENTAR depois
// ─────────────────────────────────────────────
const BASE_URL = 'https://carbontrace-api-production.up.railway.app';

// ─────────────────────────────────────────────
//  HELPER — extrai lista do wrapper HATEOAS
//  ex: response._embedded.alertaResponseList
// ─────────────────────────────────────────────
function extrairLista<T>(data: HateoasCollection<T>): T[] {
  if (!data._embedded) return [];
  const chave = Object.keys(data._embedded)[0];
  return data._embedded[chave] ?? [];
}

// ─────────────────────────────────────────────
//  HELPER — fetch genérico com tratamento de erro
// ─────────────────────────────────────────────
async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept':       'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Erro ${response.status}: ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

async function post<TBody, TResponse>(path: string, body: TBody): Promise<TResponse> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept':       'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Erro ${response.status}: ${response.statusText}`);
  }

  return response.json() as Promise<TResponse>;
}

async function put<TBody, TResponse>(path: string, body: TBody): Promise<TResponse> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Accept':       'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Erro ${response.status}: ${response.statusText}`);
  }

  return response.json() as Promise<TResponse>;
}

async function del(path: string): Promise<void> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Accept':       'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Erro ${response.status}: ${response.statusText}`);
  }
}

// ─────────────────────────────────────────────
//  ESTADOS
// ─────────────────────────────────────────────
export const estadoService = {
  listarTodos: async (): Promise<EstadoResponse[]> => {
    const data = await get<HateoasCollection<EstadoResponse>>('/estados');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<EstadoResponse> => {
    return get<EstadoResponse>(`/estados/${id}`);
  },
};

// ─────────────────────────────────────────────
//  SATÉLITES
// ─────────────────────────────────────────────
export const sateliteService = {
  listarTodos: async (): Promise<SateliteResponse[]> => {
    const data = await get<HateoasCollection<SateliteResponse>>('/satelites');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<SateliteResponse> => {
    return get<SateliteResponse>(`/satelites/${id}`);
  },
};

// ─────────────────────────────────────────────
//  USUÁRIOS
// ─────────────────────────────────────────────
export const usuarioService = {
  listarTodos: async (): Promise<UsuarioResponse[]> => {
    const data = await get<HateoasCollection<UsuarioResponse>>('/usuarios');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<UsuarioResponse> => {
    return get<UsuarioResponse>(`/usuarios/${id}`);
  },

  cadastrar: async (body: {    
    nome: string;
    email: string;
    senha: string;
    tipoUsuario: string;
  }): Promise<UsuarioResponse> => {
    return post<typeof body, UsuarioResponse>('/usuarios', body);
  },

   atualizar: async (
    id: number,
    body: {
      nome: string;
      email: string;
      senha: string;
      tipoUsuario: string;
    }
  ): Promise<UsuarioResponse> => {
    return put<typeof body, UsuarioResponse>(`/usuarios/${id}`, body);
  },
};

// ─────────────────────────────────────────────
//  REGIÕES
// ─────────────────────────────────────────────
export const regiaoService = {
  listarTodos: async (): Promise<RegiaoResponse[]> => {
    const data = await get<HateoasCollection<RegiaoResponse>>('/regioes');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<RegiaoResponse> => {
    return get<RegiaoResponse>(`/regioes/${id}`);
  },
};

// ─────────────────────────────────────────────
//  ÓRGÃOS AMBIENTAIS
// ─────────────────────────────────────────────
export const orgaoAmbientalService = {
  listarTodos: async (): Promise<OrgaoAmbientalResponse[]> => {
    const data = await get<HateoasCollection<OrgaoAmbientalResponse>>('/orgaos-ambientais');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<OrgaoAmbientalResponse> => {
    return get<OrgaoAmbientalResponse>(`/orgaos-ambientais/${id}`);
  },
};

// ─────────────────────────────────────────────
//  IMAGENS SATELITAIS
// ─────────────────────────────────────────────
export const imagemSatelitalService = {
  listarTodos: async (): Promise<ImagemSatelitalResponse[]> => {
    const data = await get<HateoasCollection<ImagemSatelitalResponse>>('/imagens-satelitais');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<ImagemSatelitalResponse> => {
    return get<ImagemSatelitalResponse>(`/imagens-satelitais/${id}`);
  },
};

// ─────────────────────────────────────────────
//  ANÁLISES
// ─────────────────────────────────────────────
export const analiseService = {
  listarTodos: async (): Promise<AnaliseResponse[]> => {
    const data = await get<HateoasCollection<AnaliseResponse>>('/analises');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<AnaliseResponse> => {
    return get<AnaliseResponse>(`/analises/${id}`);
  },

  criar: async (body: {
    dataAnalise:        string;
    areaDesmatadaKm2:   number;
    percentualVariacao: number;
    statusAlerta:       string;
    imagemSatelitalId:  number;
  }): Promise<AnaliseResponse> => {
    return post<typeof body, AnaliseResponse>('/analises', body);
  },
};
// ─────────────────────────────────────────────
//  ALERTAS
// ─────────────────────────────────────────────
export const alertaService = {
  listarTodos: async (): Promise<AlertaResponse[]> => {
    const data = await get<HateoasCollection<AlertaResponse>>('/alertas');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<AlertaResponse> => {
    return get<AlertaResponse>(`/alertas/${id}`);
  },
  
  criar: async (body: {
  descricao:        string;
  nivelCriticidade: string;
  analiseId:        number;
  dataEmissao:      string;
}): Promise<AlertaResponse> => {
  return post<typeof body, AlertaResponse>('/alertas', body);
},
};

// ─────────────────────────────────────────────
//  OCORRÊNCIAS
// ─────────────────────────────────────────────
export const ocorrenciaService = {
  listarTodos: async (): Promise<OcorrenciaResponse[]> => {
    const data = await get<HateoasCollection<OcorrenciaResponse>>('/ocorrencias');
    return extrairLista(data);
  },

  buscarPorId: async (id: number): Promise<OcorrenciaResponse> => {
    return get<OcorrenciaResponse>(`/ocorrencias/${id}`);
  },

  criar: async (body: {
    dataOcorrencia: string;
    descricao: string;
    areaEstimadaKm2: number;
    regiaoId: number;
    usuarioId: number;
  }): Promise<OcorrenciaResponse> => {
    return post<typeof body, OcorrenciaResponse>('/ocorrencias', body);
  },
};

// ─────────────────────────────────────────────
//  RELATÓRIOS
// ─────────────────────────────────────────────
export const relatorioService = {
  listarTodos: async (): Promise<RelatorioResponse[]> => {
    const data = await get<HateoasCollection<RelatorioResponse>>('/relatorios');
    return extrairLista(data);
  },
  
  buscarPorId: async (id: number): Promise<RelatorioResponse> => {
    return get<RelatorioResponse>(`/relatorios/${id}`);
  },

  criar: async (body: {
    dataGeracao:   string;
    titulo:        string;
    periodoInicio: string;
    periodoFim:    string;
    usuarioId:     number;
  }): Promise<RelatorioResponse> => {
    return post<typeof body, RelatorioResponse>('/relatorios', body);
  },
};

// ─────────────────────────────────────────────
//  ALERTAS-ÓRGÃOS
// ─────────────────────────────────────────────
export const alertaOrgaoService = {
  listarTodos: async (): Promise<AlertaOrgaoResponse[]> => {
    const data = await get<HateoasCollection<AlertaOrgaoResponse>>('/alertas-orgaos');
    return extrairLista(data);
  },
};