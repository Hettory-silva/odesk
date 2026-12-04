import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import { OdeskLogo } from '../components/ui/OdeskLogo';
import type { UserRole } from '../types/odesk';

const DEMO_ACCOUNTS: Array<{
  role: UserRole;
  name: string;
  email: string;
  roleLabel: string;
}> = [
  {
    role: 9,
    name: 'Hettory Silva',
    email: 'hettory.silva@etec.sp.gov.br',
    roleLabel: 'Admin',
  },
  {
    role: 8,
    name: 'Carlos Eduardo',
    email: 'responsavel@etec.sp.gov.br',
    roleLabel: 'Responsável',
  },
  {
    role: 1,
    name: 'Ana Beatriz',
    email: 'aluno@etec.sp.gov.br',
    roleLabel: 'Usuário',
  },
];

export function LoginPage() {
  const { login, loginDemoByRole } = useOdesk();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const result = login(email, senha);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/app/dashboard', { replace: true });
  };

  const handleDemoLogin = (role: UserRole) => {
    setError(null);
    const result = loginDemoByRole(role);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/app/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] flex flex-col">
      <div className="max-w-[1200px] w-full mx-auto px-6 py-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#525252] hover:text-[#171717] transition-colors duration-150"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Voltar ao início</span>
        </Link>
      </div>

      <main className="flex-1 flex items-center justify-center px-6 pb-12">
        <div className="odesk-page-enter w-full max-w-[420px] rounded-xl bg-white border border-black/[0.08] p-8 shadow-[0_1px_2px_rgba(0,0,0,0.05)] space-y-6">
          <div className="space-y-2">
            <OdeskLogo />
            <h1 className="text-xl font-medium text-[#171717] pt-2">Entrar no sistema</h1>
            <p className="text-sm text-[#525252]">
              Use seu e-mail institucional ou escolha uma conta de demonstração abaixo.
            </p>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-sm text-[#991B1B]"
            >
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm text-[#171717]">
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@etec.sp.gov.br"
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] placeholder:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3] transition-colors duration-150"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-senha" className="block text-sm text-[#171717]">
                Senha
              </label>
              <input
                id="login-senha"
                type="password"
                autoComplete="current-password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] placeholder:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3] transition-colors duration-150"
              />
            </div>

            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D35B3]"
            >
              Entrar
            </button>
          </form>

          <div className="pt-5 border-t border-black/[0.08] space-y-3">
            <div className="flex items-center justify-between text-xs text-[#737373]">
              <span>Acesso rápido para demonstração</span>
              <span className="font-mono">senha: 123456</span>
            </div>

            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => handleDemoLogin(account.role)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-[#F4F4F5] border border-black/[0.08] flex items-center justify-between gap-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#1D35B3]"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-[#171717] truncate">
                      {account.name}
                    </span>
                    <span className="block font-mono text-xs text-[#737373] truncate">
                      {account.email}
                    </span>
                  </span>
                  <span className="font-mono text-xs text-[#525252] shrink-0">
                    {account.roleLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
