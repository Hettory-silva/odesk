export type UserRole = 9 | 8 | 1;

export type StatusId = 1 | 2 | 3 | 4;

export type Prioridade = 'baixa' | 'media' | 'alta' | 'urgente';

export interface User {
  id: number;
  nome: string;
  sobrenome: string;
  rm: string;
  email: string;
  senha: string;
  nivel: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Predio {
  id: number;
  nome: string;
  createdAt: string;
}

export interface Local {
  id: number;
  predioId: number;
  nome: string;
  responsavelId: number;
  createdAt: string;
}

export interface Objeto {
  id: number;
  localId: number;
  nome: string;
  createdAt: string;
}

export interface Comentario {
  id: string;
  autorId: number;
  texto: string;
  tipo: 'comentario' | 'status';
  createdAt: string;
}

export interface Ocorrencia {
  id: number;
  titulo: string;
  descricao: string;
  prioridade: Prioridade;
  criadoPorId: number;
  responsavelId: number;
  predioId: number;
  localId: number;
  objetoId: number;
  statusId: StatusId;
  comentarios: Comentario[];
  createdAt: string;
  updatedAt: string;
}

export interface OdeskDatabase {
  version: 1;
  users: User[];
  predios: Predio[];
  locais: Local[];
  objetos: Objeto[];
  ocorrencias: Ocorrencia[];
}

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface PredioMetric {
  predioId: number;
  predioNome: string;
  total: number;
  pendentes: number;
  emAnalise: number;
  emAndamento: number;
  concluidas: number;
}

export interface DashboardMetrics {
  total: number;
  pendentes: number;
  emAnalise: number;
  emAndamento: number;
  concluidas: number;
  taxaResolucao: number;
  porPredio: PredioMetric[];
}

export interface TimelinePoint {
  dateKey: string;
  label: string;
  abertosDia: number;
  concluidosDia: number;
  abertosAcumulados: number;
  concluidosAcumulados: number;
}
