import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}
export function Layout({
  children
}: LayoutProps) {
  return <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Portal de Cadastro Médico</h1>
        </div>
      </header>
      <main className="container mx-auto py-8 px-4">{children}</main>
      <footer className="bg-gray-100 py-4 border-t">
        <div className="container mx-auto text-center text-gray-600 text-sm">
          &copy; {new Date().getFullYear()} Sistema de Cadastro Médico. Todos os
          direitos reservados.
        </div>
      </footer>
    </div>;
}
