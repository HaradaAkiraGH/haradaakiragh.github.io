import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { LoginMedia } from '../components/auth/LoginMedia';
import { LoginForm } from '../components/auth/LoginForm';

export const LoginPage = () => {
  useDocumentMeta({
    title: 'Вход — Stellar Wiki',
    description: 'Авторизация в интерактивной энциклопедии Wuthering Waves.',
  });

  const { user, ready } = useAuth();
  if (ready && user) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-[#07080c] flex items-center justify-center p-4 select-none"
    >
      <LoginMedia />
      <LoginForm />
    </div>
  );
};
