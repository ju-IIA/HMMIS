import React, { useEffect, useState, useRef } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DoctorRegistration } from '../components/DoctorRegistration';
import { saveFormData, getFormData, clearFormData, markRegistrationComplete, checkRegistrationStatus, FileMetadata, FormDataRecord } from '../services/indexedDB';
import { calculateSHA256, isValidFileSize, isValidFileType, formatFileSize, formatTimestamp } from '../utils/fileUtils';
import { submitRegistration } from '../services/api';
// Define form validation schema with Zod
const formSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  cpf: z.string().min(1, 'CPF é obrigatório'),
  crmEs: z.string().min(1, 'CRM-ES é obrigatório'),
  email: z.string().email('E-mail inválido').min(1, 'E-mail é obrigatório')
  // Add other fields as needed
});
// Schema for file uploads
const fileSchema = z.object({
  name: z.string(),
  type: z.string(),
  size: z.number().max(10 * 1024 * 1024, 'Arquivo muito grande (máximo 10MB)'),
  lastModified: z.number()
});
export function Registration() {
  const {
    user,
    isAuthenticated,
    isLoading
  } = useAuth();
  const methods = useForm({
    resolver: zodResolver(formSchema),
    mode: 'onChange'
  });
  const [files, setFiles] = useState<Record<string, File>>({});
  const [fileMetadata, setFileMetadata] = useState<Record<string, FileMetadata>>({});
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isRegistrationComplete, setIsRegistrationComplete] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    // Load saved data when user is authenticated
    const loadSavedData = async () => {
      if (user) {
        try {
          // Check if user has already completed registration
          const completed = await checkRegistrationStatus(user.id);
          setIsRegistrationComplete(completed);
          if (!completed) {
            // Load saved form data
            const savedData = await getFormData(user.id);
            if (savedData) {
              // Set form values
              Object.entries(savedData.formValues).forEach(([key, value]) => {
                methods.setValue(key, value);
              });
              // Set file metadata
              setFileMetadata(savedData.files);
              setLastSaved(savedData.lastSaved);
            }
          }
        } catch (error) {
          console.error('Error loading saved data:', error);
          setError('Erro ao carregar dados salvos. Tente novamente.');
        }
      }
    };
    loadSavedData();
  }, [user, methods]);
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // Validate file type and size
    if (!isValidFileType(file)) {
      setError(`Tipo de arquivo não suportado. Tipos aceitos: PDF, JPG, PNG`);
      return;
    }
    if (!isValidFileSize(file)) {
      setError(`Arquivo muito grande. Tamanho máximo: ${formatFileSize(10 * 1024 * 1024)}`);
      return;
    }
    try {
      // Calculate SHA256 hash
      const hash = await calculateSHA256(file);
      // Store file and metadata
      setFiles(prev => ({
        ...prev,
        [fieldName]: file
      }));
      setFileMetadata(prev => ({
        ...prev,
        [fieldName]: {
          name: file.name,
          type: file.type,
          size: file.size,
          lastModified: file.lastModified,
          hash
        }
      }));
      setError(null);
    } catch (error) {
      console.error('Error processing file:', error);
      setError('Erro ao processar arquivo. Tente novamente.');
    }
  };
  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setError(null);
    try {
      // Get form values
      const formValues = methods.getValues();
      // Save to IndexedDB
      const timestamp = await saveFormData(user.id, formValues, fileMetadata);
      setLastSaved(timestamp);
      setSuccess('Alterações salvas com sucesso!');
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error saving data:', error);
      setError('Erro ao salvar dados. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };
  const handleClear = async () => {
    if (!user || !window.confirm('Tem certeza que deseja limpar o rascunho? Esta ação não pode ser desfeita.')) return;
    try {
      // Clear data from IndexedDB
      await clearFormData(user.id);
      // Reset form
      methods.reset();
      setFiles({});
      setFileMetadata({});
      setLastSaved(null);
      setSuccess('Rascunho limpo com sucesso!');
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error clearing data:', error);
      setError('Erro ao limpar dados. Tente novamente.');
    }
  };
  const handleSubmit = async () => {
    if (!user) return;
    // Validate form
    const isValid = await methods.trigger();
    if (!isValid) {
      setError('Por favor, corrija os erros no formulário antes de enviar.');
      if (formRef.current) {
        formRef.current.scrollIntoView({
          behavior: 'smooth'
        });
      }
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      // Get form values
      const formValues = methods.getValues();
      // Submit to API
      const response = await submitRegistration(user.id, formValues, fileMetadata, files);
      if (response.success) {
        // Mark registration as complete
        await markRegistrationComplete(user.id);
        // Clear local data
        await clearFormData(user.id);
        setIsRegistrationComplete(true);
        setSuccess('Cadastro concluído com sucesso!');
      } else {
        setError(response.message || 'Erro ao enviar cadastro. Tente novamente.');
      }
    } catch (error) {
      console.error('Error submitting data:', error);
      setError('Erro ao enviar cadastro. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  if (isRegistrationComplete) {
    return <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center py-12">
          <div className="mb-4 text-green-500">
            <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Cadastro Concluído!
          </h2>
          <p className="text-gray-600 mb-8">
            Seu cadastro foi enviado com sucesso e está em análise.
          </p>
          <p className="text-gray-500">
            Entraremos em contato através do e-mail:{' '}
            <span className="font-semibold">{user?.email}</span>
          </p>
        </div>
      </div>;
  }
  return <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Formulário de Cadastro Médico
            </h2>
            <p className="text-gray-600">
              Preencha o formulário abaixo com suas informações
            </p>
          </div>
          {user && <div className="flex items-center">
              {user.picture && <img src={user.picture} alt={user.name} className="h-10 w-10 rounded-full mr-2" />}
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>}
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>}
        {lastSaved && <div className="flex items-center mb-4 text-sm text-gray-500">
            <span className="mr-2">Última alteração:</span>
            <span className="font-medium">{formatTimestamp(lastSaved)}</span>
            <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs">
              local
            </span>
          </div>}
        <FormProvider {...methods}>
          <form ref={formRef} onSubmit={methods.handleSubmit(handleSubmit)}>
            <DoctorRegistration />
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex flex-wrap gap-4 justify-between">
                <button type="button" onClick={handleClear} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors" disabled={isSubmitting || isSaving}>
                  Limpar Rascunho
                </button>
                <div className="flex gap-4">
                  <button type="button" onClick={handleSave} className="px-4 py-2 border border-blue-300 rounded-md text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors" disabled={isSubmitting || isSaving}>
                    {isSaving ? <>
                        <span className="inline-block animate-spin h-4 w-4 border-t-2 border-blue-500 rounded-full mr-2"></span>
                        Salvando...
                      </> : 'Salvar Alterações'}
                  </button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors" disabled={isSubmitting || isSaving}>
                    {isSubmitting ? <>
                        <span className="inline-block animate-spin h-4 w-4 border-t-2 border-white rounded-full mr-2"></span>
                        Enviando...
                      </> : 'Concluir Cadastro'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>;
}