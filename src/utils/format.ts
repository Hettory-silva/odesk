import type { Prioridade, StatusId, UserRole } from '../types/odesk';

export function formatProtocol(id: number): string {
  return `OD-${String(id).padStart(4, '0')}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getInitials(nome: string, sobrenome: string): string {
  const a = nome.trim().charAt(0).toUpperCase();
  const b = sobrenome.trim().charAt(0).toUpperCase();
  return `${a}${b}` || 'OD';
}

export const STATUS_META: Record<StatusId, { label: string; dotColor: string; textColor: string }> = {
  1: { label: 'Pendente', dotColor: '#DC2626', textColor: '#991B1B' },
  2: { label: 'Em análise', dotColor: '#D97706', textColor: '#92400E' },
  3: { label: 'Em andamento', dotColor: '#1D35B3', textColor: '#1D35B3' },
  4: { label: 'Concluída', dotColor: '#16A34A', textColor: '#166534' },
};

export const PRIORITY_META: Record<Prioridade, { label: string; color: string }> = {
  baixa: { label: 'Baixa', color: '#737373' },
  media: { label: 'Média', color: '#525252' },
  alta: { label: 'Alta', color: '#B45309' },
  urgente: { label: 'Urgente', color: '#DC2626' },
};

export const ROLE_META: Record<UserRole, { label: string }> = {
  9: { label: 'Admin' },
  8: { label: 'Responsável' },
  1: { label: 'Usuário' },
};
