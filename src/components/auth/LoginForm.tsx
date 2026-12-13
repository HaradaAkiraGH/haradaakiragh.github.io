import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.95, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring' as const,
      stiffness: 115,
      damping: 18,
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 140, damping: 16 },
  },
};

export function LoginForm() {
  const { demo, login, register } = useAuth();
  const navigate = useNavigate();

  // Состояние формы
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password, remember);
      } else {
        await register(email.trim(), password, nickname.trim(), remember);
      }
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка авторизации');
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="relative z-20 w-full max-w-[420px] rounded-[28px] bg-[#0b0d14]/55 backdrop-blur-2xl border border-white/[0.12] shadow-[0_30px_90px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.12)] p-7 sm:p-9 overflow-hidden"
    >
      {/* Золотистая световая линия на верхней грани */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-10 h-[1px] bg-gradient-to-r from-transparent via-[#caa07d]/60 to-transparent"
      />

      {/* Декоративные уголки-скобы интерфейса Соларис-3 */}
      <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 w-2.5 h-2.5 border-t border-l border-[#caa07d]/40 rounded-tl-sm" />
      <span aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3.5 w-2.5 h-2.5 border-t border-r border-[#caa07d]/40 rounded-tr-sm" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 w-2.5 h-2.5 border-b border-l border-[#caa07d]/40 rounded-bl-sm" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 right-3.5 w-2.5 h-2.5 border-b border-r border-[#caa07d]/40 rounded-br-sm" />

      {/* Мягкое внутреннее свечение сверху */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-36 rounded-full bg-[#caa07d]/15 blur-3xl"
      />

      {/* Переключатель Вход / Регистрация */}
      <motion.div
        variants={itemVariants}
        className="relative grid grid-cols-2 p-1 mb-7 rounded-2xl bg-black/45 border border-white/[0.08]"
      >
        {(['login', 'register'] as const).map((tab) => {
          const active = mode === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError(null);
              }}
              className={`relative z-10 py-2.5 text-[13px] font-bold tracking-tight rounded-xl transition-colors focus-ring ${
                active ? 'text-[#0b0d14]' : 'text-gray-400 hover:text-ivory'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="auth-mode-pill"
                  transition={{ type: 'spring' as const, stiffness: 320, damping: 26 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#f7ece6] via-[#e5c5a8] to-[#caa07d] shadow-[0_2px_16px_rgba(202,160,125,0.35)] -z-10"
                />
              )}
              {tab === 'login' ? 'Вход' : 'Регистрация'}
            </button>
          );
        })}
      </motion.div>

      {/* Заголовок карточки (тем же шрифтом и жирностью, что и STELLAR WIKI) */}
      <motion.div variants={itemVariants} className="text-center mb-7">
        <AnimatePresence mode="wait">
          <motion.h1
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="text-2xl sm:text-[27px] font-extrabold tracking-tight text-white leading-snug"
          >
            {mode === 'login' ? (
              <>
                С возвращением,{' '}
                <span className="bg-gradient-to-r from-[#f7ece6] to-[#caa07d] bg-clip-text text-transparent">
                  Ровер
                </span>
              </>
            ) : (
              <>
                Новый{' '}
                <span className="bg-gradient-to-r from-[#f7ece6] to-[#caa07d] bg-clip-text text-transparent">
                  аккаунт
                </span>
              </>
            )}
          </motion.h1>
        </AnimatePresence>
        <p className="text-[13px] font-medium text-gray-400 mt-1.5">
          {mode === 'login'
            ? 'Войди для синхронизации ростера и истории круток'
            : 'Создай профиль для сохранения данных в облаке'}
        </p>
      </motion.div>

      {/* Уведомление об ошибке */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs font-medium">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-300" />
              <span>{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Поля ввода */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence initial={false}>
          {mode === 'register' && (
            <motion.div
              key="nickname-field"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <label className="block pb-1">
                <span className="block text-xs font-bold text-ivory/90 mb-1.5 ml-0.5">
                  Никнейм <span className="text-gray-500 font-medium">(2–24 символа)</span>
                </span>
                <div className="relative flex items-center group">
                  <User size={16} className="absolute left-3.5 text-gray-400 group-focus-within:text-[#caa07d] transition-colors pointer-events-none" />
                  <input
                    type="text"
                    required={mode === 'register'}
                    minLength={2}
                    maxLength={24}
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="Rover"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/35 border border-white/[0.1] text-sm font-medium text-ivory placeholder-gray-500 focus:outline-none focus:border-[#caa07d]/60 focus:bg-black/50 transition-all"
                  />
                </div>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.label variants={itemVariants} className="block">
          <span className="block text-xs font-bold text-ivory/90 mb-1.5 ml-0.5">
            Электронная почта
          </span>
          <div className="relative flex items-center group">
            <Mail size={16} className="absolute left-3.5 text-gray-400 group-focus-within:text-[#caa07d] transition-colors pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rover@solaris.gg"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/35 border border-white/[0.1] text-sm font-medium text-ivory placeholder-gray-500 focus:outline-none focus:border-[#caa07d]/60 focus:bg-black/50 transition-all"
            />
          </div>
        </motion.label>

        <motion.label variants={itemVariants} className="block">
          <span className="block text-xs font-bold text-ivory/90 mb-1.5 ml-0.5">
            Пароль {mode === 'register' && <span className="text-gray-500 font-medium">(мин. 8 символов)</span>}
          </span>
          <div className="relative flex items-center group">
            <Lock size={16} className="absolute left-3.5 text-gray-400 group-focus-within:text-[#caa07d] transition-colors pointer-events-none" />
            <input
              type={showPass ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/35 border border-white/[0.1] text-sm font-medium text-ivory placeholder-gray-500 focus:outline-none focus:border-[#caa07d]/60 focus:bg-black/50 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Скрыть пароль' : 'Показать пароль'}
              className="absolute right-3 text-gray-400 hover:text-ivory transition-colors"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </motion.label>

        {/* Чекбокс */}
        <motion.div
          variants={itemVariants}
          className="flex items-center justify-between text-xs font-medium text-gray-300 pt-0.5"
        >
          <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-white/25 bg-black/40 accent-[#caa07d] cursor-pointer"
            />
            <span>Запомнить меня</span>
          </label>
          {demo && (
            <span className="text-[11px] font-semibold text-[#caa07d]">Демо-режим</span>
          )}
        </motion.div>

        {/* Кнопка отправки */}
        <motion.div variants={itemVariants} className="pt-2">
          <motion.button
            whileHover={{ scale: 1.015, boxShadow: '0 0 30px rgba(202, 160, 125, 0.4)' }}
            whileTap={{ scale: 0.985 }}
            type="submit"
            disabled={busy}
            className="group relative w-full py-3 rounded-xl bg-gradient-to-r from-[#caa07d] via-[#e5c5a8] to-[#f7ece6] text-[#0b0d14] font-extrabold text-sm tracking-tight shadow-lg overflow-hidden transition-all disabled:opacity-50 focus-ring flex items-center justify-center gap-2"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/50 to-transparent"
            />
            <span>
              {busy
                ? 'Подождите...'
                : mode === 'login'
                ? 'Войти в систему'
                : 'Создать аккаунт'}
            </span>
            {!busy && (
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            )}
          </motion.button>
        </motion.div>
      </form>

      {/* Подвал */}
      <motion.div variants={itemVariants} className="mt-6 text-center text-xs font-medium text-gray-400">
        {mode === 'login' ? (
          <>
            Нет аккаунта?{' '}
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className="font-bold text-ivory hover:text-[#caa07d] underline underline-offset-4 transition-colors"
            >
              Зарегистрироваться
            </button>
          </>
        ) : (
          <>
            Уже есть аккаунт?{' '}
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className="font-bold text-ivory hover:text-[#caa07d] underline underline-offset-4 transition-colors"
            >
              Войти
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
