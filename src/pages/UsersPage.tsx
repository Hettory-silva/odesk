import { useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { ChevronDown, Eye, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import { canEditUser, canManageUsers } from '../store/domain';
import type { User, UserRole } from '../types/odesk';
import { formatDate, ROLE_META } from '../utils/format';
import { resizeAvatarFile } from '../utils/imageResize';
import { Avatar } from '../components/ui/Avatar';
import { Modal } from '../components/ui/Modal';

interface UserFormState {
  nome: string;
  sobrenome: string;
  rm: string;
  email: string;
  senha: string;
  nivel: UserRole;
  avatar?: string;
  avatarRemoved: boolean;
}

const EMPTY_FORM: UserFormState = {
  nome: '',
  sobrenome: '',
  rm: '',
  email: '',
  senha: '',
  nivel: 1,
  avatar: undefined,
  avatarRemoved: false,
};

export function UsersPage() {
  const { db, currentUser, createUser, updateUser, deleteUser } = useOdesk();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const isAdmin = canManageUsers(currentUser);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.users.filter((u) => {
      if (roleFilter && u.nivel !== Number(roleFilter)) return false;
      if (!q) return true;
      return `${u.nome} ${u.sobrenome} ${u.rm} ${u.email}`.toLowerCase().includes(q);
    });
  }, [db.users, query, roleFilter]);

  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setCreateOpen(true);
  };

  const openEdit = (u: User) => {
    setCreateOpen(false);
    setEditingUser(u);
    setForm({
      nome: u.nome,
      sobrenome: u.sobrenome,
      rm: u.rm,
      email: u.email,
      senha: '',
      nivel: u.nivel,
      avatar: u.avatar,
      avatarRemoved: false,
    });
    setFormError(null);
  };

  const closeFormModal = () => {
    setCreateOpen(false);
    setEditingUser(null);
    setFormError(null);
  };

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormError(null);
    const result = await resizeAvatarFile(file);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setForm((prev) => ({ ...prev, avatar: result.data, avatarRemoved: false }));
  };

  const handleSubmitForm = (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (editingUser) {
      const res = updateUser(editingUser.id, {
        nome: form.nome,
        sobrenome: form.sobrenome,
        rm: form.rm,
        email: form.email,
        senha: form.senha.trim() ? form.senha : undefined,
        nivel: isAdmin ? form.nivel : undefined,
        avatar: form.avatarRemoved ? null : form.avatar,
      });
      if (!res.ok) {
        setFormError(res.error);
        return;
      }
      closeFormModal();
      return;
    }

    const res = createUser({
      nome: form.nome,
      sobrenome: form.sobrenome,
      rm: form.rm,
      email: form.email,
      senha: form.senha,
      nivel: form.nivel,
      avatar: form.avatar,
    });
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    closeFormModal();
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;
    setDeleteError(null);
    const res = deleteUser(userToDelete.id);
    if (!res.ok) {
      setDeleteError(res.error);
      return;
    }
    setUserToDelete(null);
  };

  const formModalOpen = createOpen || editingUser !== null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] text-[#171717]">Usuários</h1>
          <p className="text-sm text-[#525252] mt-1 font-mono tabular-nums">
            {filteredUsers.length} de {db.users.length} cadastros
          </p>
        </div>
        {isAdmin ? (
          <button
            type="button"
            onClick={openCreate}
            className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150"
          >
            <Plus size={16} strokeWidth={1.5} />
            <span>Novo usuário</span>
          </button>
        ) : null}
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-white border border-black/[0.08] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, RM ou e-mail"
            aria-label="Buscar usuários"
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#FAFAFA] border border-black/[0.1] text-sm text-[#171717] placeholder:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
          />
        </div>
        <div className="sm:col-span-4 relative">
          <select
            aria-label="Filtrar por perfil"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full h-9 px-8 rounded-lg appearance-none bg-[#FAFAFA] border border-black/[0.1] text-sm text-center text-[#171717] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
          >
            <option value="">Todos os perfis</option>
            <option value="9">Admin</option>
            <option value="8">Responsável</option>
            <option value="1">Usuário</option>
          </select>
          <ChevronDown
            size={15}
            strokeWidth={1.5}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none"
          />
        </div>
      </div>

      {/* Desktop & Tablet Responsive Table (Zero Horizontal Scroll) */}
      <div className="hidden md:block rounded-xl bg-white border border-black/[0.08] overflow-hidden">
        <table className="w-full table-fixed text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAFA] border-b border-black/[0.08] text-xs font-medium text-[#525252]">
              <th className="py-3 px-4 font-medium w-[220px]">Usuário</th>
              <th className="hidden lg:table-cell py-3 px-4 font-medium text-center w-[92px]">RM</th>
              <th className="py-3 px-4 font-medium">E-mail</th>
              <th className="py-3 px-4 font-medium text-center w-[112px]">Perfil</th>
              <th className="py-3 px-4 font-medium text-center w-[116px]">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.06] text-sm">
            {filteredUsers.map((u, idx) => {
              const fullName = `${u.nome} ${u.sobrenome}`;
              const allowEdit = canEditUser(currentUser, u.id);
              const allowDelete = isAdmin && currentUser?.id !== u.id;
              return (
                <tr
                  key={u.id}
                  style={{ ['--stagger-i' as string]: Math.min(idx, 7) }}
                  className="odesk-row-enter hover:bg-[#F4F4F5]/75 transition-colors duration-150"
                >
                  <td className="py-3.5 px-4 align-middle min-w-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar nome={u.nome} sobrenome={u.sobrenome} avatar={u.avatar} size="sm" />
                      <div className="min-w-0">
                        <div className="font-medium text-[#171717] truncate">{fullName}</div>
                        <div className="lg:hidden font-mono text-xs text-[#737373] truncate">
                          RM {u.rm}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden lg:table-cell py-3.5 px-4 align-middle text-center font-mono text-xs tabular-nums text-[#525252] whitespace-nowrap">
                    {u.rm}
                  </td>
                  <td className="py-3.5 px-4 align-middle text-[#525252] truncate" title={u.email}>
                    {u.email}
                  </td>
                  <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                    <span className="font-mono text-xs text-[#525252]">
                      {ROLE_META[u.nivel].label}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewUser(u)}
                        aria-label={`Visualizar ${fullName}`}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5] hover:text-[#171717]"
                      >
                        <Eye size={16} strokeWidth={1.5} />
                      </button>
                      {allowEdit ? (
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          aria-label={`Editar ${fullName}`}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5] hover:text-[#171717]"
                        >
                          <Pencil size={16} strokeWidth={1.5} />
                        </button>
                      ) : null}
                      {allowDelete ? (
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setUserToDelete(u);
                          }}
                          aria-label={`Excluir ${fullName}`}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <Trash2 size={16} strokeWidth={1.5} />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 px-4 text-center text-sm text-[#737373]">
                  Nenhum usuário encontrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filteredUsers.map((u, idx) => {
          const fullName = `${u.nome} ${u.sobrenome}`;
          const allowEdit = canEditUser(currentUser, u.id);
          const allowDelete = isAdmin && currentUser?.id !== u.id;
          return (
            <div
              key={u.id}
              style={{ ['--stagger-i' as string]: Math.min(idx, 7) }}
              className="odesk-row-enter rounded-xl bg-white border border-black/[0.08] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar nome={u.nome} sobrenome={u.sobrenome} avatar={u.avatar} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#171717] truncate">{fullName}</div>
                    <div className="font-mono text-xs text-[#737373] truncate">
                      {ROLE_META[u.nivel].label} • RM {u.rm}
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-xs text-[#525252] truncate">{u.email}</div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => setViewUser(u)}
                  className="h-8 px-3 rounded-lg bg-[#F4F4F5] text-xs font-medium text-[#171717]"
                >
                  Ver ficha
                </button>
                {allowEdit ? (
                  <button
                    type="button"
                    onClick={() => openEdit(u)}
                    className="h-8 px-3 rounded-lg border border-black/[0.1] text-xs font-medium text-[#171717]"
                  >
                    Editar
                  </button>
                ) : null}
                {allowDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setUserToDelete(u);
                    }}
                    className="h-8 px-3 rounded-lg border border-[#FECACA] text-xs font-medium text-[#DC2626]"
                  >
                    Excluir
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
        {filteredUsers.length === 0 ? (
          <div className="rounded-xl bg-white border border-black/[0.08] p-8 text-center text-sm text-[#737373]">
            Nenhum usuário encontrado.
          </div>
        ) : null}
      </div>

      {/* View Modal */}
      <Modal
        open={viewUser !== null}
        title="Ficha do usuário"
        onClose={() => setViewUser(null)}
        maxWidthClass="max-w-md"
      >
        {viewUser ? (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar
                nome={viewUser.nome}
                sobrenome={viewUser.sobrenome}
                avatar={viewUser.avatar}
                size="lg"
              />
              <div>
                <div className="text-base font-medium text-[#171717]">
                  {viewUser.nome} {viewUser.sobrenome}
                </div>
                <div className="font-mono text-xs text-[#737373] mt-0.5">
                  {ROLE_META[viewUser.nivel].label} • RM {viewUser.rm}
                </div>
              </div>
            </div>
            <dl className="space-y-3 text-sm border-t border-black/[0.08] pt-4">
              <div>
                <dt className="text-xs text-[#737373]">E-mail</dt>
                <dd className="text-[#171717] mt-0.5">{viewUser.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#737373]">Cadastro</dt>
                <dd className="font-mono text-xs text-[#525252] mt-0.5">
                  {formatDate(viewUser.createdAt)}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </Modal>

      {/* Create / Edit Modal */}
      <Modal
        open={formModalOpen}
        title={editingUser ? 'Editar usuário' : 'Novo usuário'}
        onClose={closeFormModal}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          {formError ? (
            <div
              role="alert"
              className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-sm text-[#991B1B]"
            >
              {formError}
            </div>
          ) : null}

          <div className="flex items-center gap-4 pb-2">
            <Avatar
              nome={form.nome || 'U'}
              sobrenome={form.sobrenome || ''}
              avatar={form.avatarRemoved ? undefined : form.avatar}
              size="lg"
            />
            <div className="space-y-2">
              <label className="h-8 px-3 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#171717] inline-flex items-center gap-1.5 cursor-pointer">
                <Upload size={14} strokeWidth={1.5} />
                <span>Enviar foto</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              {form.avatar && !form.avatarRemoved ? (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, avatar: undefined, avatarRemoved: true }))}
                  className="block text-xs text-[#DC2626] hover:underline"
                >
                  Remover foto
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="user-nome" className="block text-sm text-[#171717]">
                Nome
              </label>
              <input
                id="user-nome"
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm((p) => ({ ...p, nome: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="user-sobrenome" className="block text-sm text-[#171717]">
                Sobrenome
              </label>
              <input
                id="user-sobrenome"
                type="text"
                required
                value={form.sobrenome}
                onChange={(e) => setForm((p) => ({ ...p, sobrenome: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="user-rm" className="block text-sm text-[#171717]">
                RM
              </label>
              <input
                id="user-rm"
                type="text"
                required
                value={form.rm}
                onChange={(e) => setForm((p) => ({ ...p, rm: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm font-mono focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              />
            </div>

            {isAdmin ? (
              <div className="space-y-1.5">
                <label htmlFor="user-nivel" className="block text-sm text-[#171717]">
                  Nível de acesso
                </label>
                <select
                  id="user-nivel"
                  value={form.nivel}
                  onChange={(e) => setForm((p) => ({ ...p, nivel: Number(e.target.value) as UserRole }))}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                >
                  <option value={1}>Usuário (1)</option>
                  <option value={8}>Responsável (8)</option>
                  <option value={9}>Admin (9)</option>
                </select>
              </div>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="user-email" className="block text-sm text-[#171717]">
              E-mail
            </label>
            <input
              id="user-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="user-senha" className="block text-sm text-[#171717]">
              {editingUser ? 'Nova senha (opcional)' : 'Senha'}
            </label>
            <input
              id="user-senha"
              type="password"
              required={!editingUser}
              value={form.senha}
              onChange={(e) => setForm((p) => ({ ...p, senha: e.target.value }))}
              placeholder={editingUser ? 'Deixe em branco para manter a atual' : 'Digite a senha'}
              className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-black/[0.08]">
            <button
              type="button"
              onClick={closeFormModal}
              className="h-9 px-4 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium"
            >
              Salvar usuário
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={userToDelete !== null}
        title="Excluir usuário"
        onClose={() => {
          setUserToDelete(null);
          setDeleteError(null);
        }}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          {deleteError ? (
            <div
              role="alert"
              className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-sm text-[#991B1B]"
            >
              {deleteError}
            </div>
          ) : null}
          <p className="text-sm text-[#525252]">
            Confirma a exclusão de{' '}
            <span className="font-medium text-[#171717]">
              {userToDelete ? `${userToDelete.nome} ${userToDelete.sobrenome}` : ''}
            </span>
            ?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setUserToDelete(null);
                setDeleteError(null);
              }}
              className="h-9 px-4 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-sm"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-medium"
            >
              Confirmar exclusão
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
