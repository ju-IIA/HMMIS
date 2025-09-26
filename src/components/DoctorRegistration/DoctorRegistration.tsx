import React from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, User, GraduationCap, FileText, Car, Mail, Phone, MapPin } from 'lucide-react';
interface DoctorFormData {
  // Identificação
  nome: string;
  cpf: string;
  cns: string;
  nomeMae: string;
  nomePai: string;
  dataNascimento: string;
  municipioNascimento: string;
  ufNascimento: string;
  numeroIdentidade: string;
  ufCI: string;
  orgaoEmissorCI: string;
  dataEmissaoCI: string;
  cep: string;
  enderecoNumero: string;
  enderecoComplemento: string;
  crmEs: string;
  email: string;
  telefone: string;
  assinaturaDigital: 'sim' | 'nao';
  carroPropio: 'sim' | 'nao';
  modeloCarro?: string;
  placaCarro?: string;
  // Formação
  faculdadeFormacao: string;
  dataFormacao: string;
  residenciaMedica: 'sim' | 'nao';
  especialidadeResidencia?: string;
  posGraduacao: 'sim' | 'nao';
}
interface DoctorRegistrationProps {
  'data-id'?: string;
}
export function DoctorRegistration({
  'data-id': dataId
}: DoctorRegistrationProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: {
      errors
    }
  } = useForm<DoctorFormData>();
  const carroPropio = watch('carroPropio');
  const residenciaMedica = watch('residenciaMedica');
  const onSubmit = (data: DoctorFormData) => {
    console.log('Dados do médico:', data);
    // Aqui você implementaria o envio dos dados
  };
  const documentosNecessarios = ['CNH, CPF, OU RG', 'FOTO 3X4 ATUALIZADA', 'COMPROVANTE DE ENDEREÇO', 'CARTÃO DO SUS', 'Carteira de identidade frente e verso', 'Carteira CRM frente/verso', 'Título de Eleitor frente/verso', 'Diploma medicina', 'Certidão de Casamento (se casado)', 'Comprovante de endereço', 'PIS / Carteira de trabalho', 'Certificado de residência médica OU declaração de residência médica EM CURSO', 'Certificado de especialidade/pós graduação', 'Certificados de cursos diversos (ACLS, ATLS, PALS ou qualquer outro)', 'Currículo atualizado'];
  return <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 text-white p-6">
            <div className="flex items-center gap-3">
              <User className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">
                  Cadastro de Novo Profissional
                </h1>
              </div>
            </div>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-8">
            {/* Seção Dados Pessoais */}
            <section>
              <div className="flex items-center gap-2 mb-6">
                <User className="h-5 w-5 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Dados Pessoais
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do profissional *
                  </label>
                  <input {...register('nome', {
                  required: 'Nome é obrigatório'
                })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nome completo do médico" />
                  {errors.nome && <p className="text-red-500 text-sm mt-1">
                      {errors.nome.message}
                    </p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CPF *
                  </label>
                  <input {...register('cpf', {
                  required: 'CPF é obrigatório'
                })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="000.000.000-00" />
                  {errors.cpf && <p className="text-red-500 text-sm mt-1">
                      {errors.cpf.message}
                    </p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome da mãe
                  </label>
                  <input {...register('nomeMae')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nome completo da mãe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do pai
                  </label>
                  <input {...register('nomePai')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nome completo do pai" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de nascimento
                  </label>
                  <input type="date" {...register('dataNascimento')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Município de nascimento
                  </label>
                  <input {...register('municipioNascimento')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Cidade de nascimento" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    UF de nascimento
                  </label>
                  <select {...register('ufNascimento')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione</option>
                    <option value="ES">ES</option>
                    <option value="SP">SP</option>
                    <option value="RJ">RJ</option>
                    <option value="MG">MG</option>
                    {/* Adicione outros estados conforme necessário */}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número identidade
                  </label>
                  <input {...register('numeroIdentidade')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="RG" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    UF CI
                  </label>
                  <select {...register('ufCI')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione</option>
                    <option value="ES">ES</option>
                    <option value="SP">SP</option>
                    <option value="RJ">RJ</option>
                    <option value="MG">MG</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Órgão emissor CI
                  </label>
                  <input {...register('orgaoEmissorCI')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="SSP, PC, etc." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de emissão CI
                  </label>
                  <input type="date" {...register('dataEmissaoCI')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              {/* Endereço */}
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <h3 className="text-lg font-medium text-gray-800">
                    Endereço
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CEP
                    </label>
                    <input {...register('cep')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="00000-000" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número
                    </label>
                    <input {...register('enderecoNumero')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Número" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Complemento
                    </label>
                    <input {...register('enderecoComplemento')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Apto, sala, etc." />
                  </div>
                </div>
              </div>
              {/* Contato */}
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-4">
                  <Phone className="h-4 w-4 text-blue-600" />
                  <h3 className="text-lg font-medium text-gray-800">Contato</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail className="inline h-4 w-4 mr-1" />
                      E-mail *
                    </label>
                    <input type="email" {...register('email', {
                    required: 'E-mail é obrigatório'
                  })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="medico@email.com" />
                    {errors.email && <p className="text-red-500 text-sm mt-1">
                        {errors.email.message}
                      </p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="inline h-4 w-4 mr-1" />
                      Telefone
                    </label>
                    <input {...register('telefone')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="(00) 00000-0000" />
                  </div>
                </div>
              </div>
              {/* Informações Adicionais */}
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Possui Assinatura Digital?
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center">
                      <input type="radio" {...register('assinaturaDigital')} value="sim" className="mr-2" />
                      Sim
                    </label>
                    <label className="flex items-center">
                      <input type="radio" {...register('assinaturaDigital')} value="nao" className="mr-2" />
                      Não
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    <Car className="inline h-4 w-4 mr-1" />
                    Possui carro próprio?
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center">
                      <input type="radio" {...register('carroPropio')} value="sim" className="mr-2" />
                      Sim
                    </label>
                    <label className="flex items-center">
                      <input type="radio" {...register('carroPropio')} value="nao" className="mr-2" />
                      Não
                    </label>
                  </div>
                </div>
                {carroPropio === 'sim' && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Modelo
                      </label>
                      <input {...register('modeloCarro')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: Honda Civic" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Placa
                      </label>
                      <input {...register('placaCarro')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="ABC-1234" />
                    </div>
                  </div>}
              </div>
            </section>
            {/* Seção Identificação Profissional */}
            <section>
              <div className="flex items-center gap-2 mb-6">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Identificação Profissional
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CRM-ES *
                  </label>
                  <input {...register('crmEs', {
                  required: 'CRM-ES é obrigatório'
                })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0000" />
                  {errors.crmEs && <p className="text-red-500 text-sm mt-1">
                      {errors.crmEs.message}
                    </p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número CNS
                  </label>
                  <input {...register('cns')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Cartão Nacional de Saúde" />
                </div>
              </div>
            </section>
            {/* Seção Formação Profissional */}
            <section>
              <div className="flex items-center gap-2 mb-6">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Formação Profissional
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Faculdade de formação
                  </label>
                  <input {...register('faculdadeFormacao')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nome da instituição" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de formação
                  </label>
                  <input type="date" {...register('dataFormacao')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Residência Médica
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center">
                      <input type="radio" {...register('residenciaMedica')} value="nao" className="mr-2" />
                      Não
                    </label>
                    <label className="flex items-center">
                      <input type="radio" {...register('residenciaMedica')} value="sim" className="mr-2" />
                      Sim
                    </label>
                  </div>
                </div>
                {residenciaMedica === 'sim' && <div className="ml-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Especialidade
                    </label>
                    <input {...register('especialidadeResidencia')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: Cardiologia, Pediatria, etc." />
                  </div>}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Pós-Graduação
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center">
                      <input type="radio" {...register('posGraduacao')} value="nao" className="mr-2" />
                      Não
                    </label>
                    <label className="flex items-center">
                      <input type="radio" {...register('posGraduacao')} value="sim" className="mr-2" />
                      Sim
                    </label>
                  </div>
                </div>
              </div>
            </section>
            {/* Seção Documentos */}
            <section>
              <div className="flex items-center gap-2 mb-6">
                <FileText className="h-5 w-5 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Upload de Documentos
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {documentosNecessarios.map((documento, index) => <div key={index} className="flex items-start gap-2 p-2">
                    <span className="text-green-500 font-bold">✅</span>
                    <span className="text-sm text-gray-700">{documento}</span>
                  </div>)}
              </div>
            </section>
            {/* Botões */}
            <div className="flex justify-end gap-4 pt-6 border-t">
              <button type="button" className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button type="button" className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                Salvar Alterações
              </button>
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                Concluir Cadastro
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>;
}