const MESSAGES: Record<string, string> = {
  "firebase/not-configured": "O Firebase não está configurado. Preencha o arquivo .env.local (veja o README).",
  "auth/invalid-email": "E-mail inválido.",
  "auth/user-disabled": "Esta conta foi desativada.",
  "auth/user-not-found": "E-mail ou senha incorretos.",
  "auth/wrong-password": "E-mail ou senha incorretos.",
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/email-already-in-use": "Este e-mail já está cadastrado. Tente entrar.",
  "auth/weak-password": "A senha é fraca. Use pelo menos 6 caracteres.",
  "auth/missing-password": "Informe a senha.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente novamente.",
  "auth/network-request-failed": "Falha de conexão. Verifique sua internet.",
  "auth/popup-closed-by-user": "Login com Google cancelado.",
  "auth/cancelled-popup-request": "Login com Google cancelado.",
  "auth/popup-blocked": "O navegador bloqueou a janela de login. Libere pop-ups e tente de novo.",
  "auth/unauthorized-domain":
    "Domínio não autorizado. Adicione-o em Firebase Console > Authentication > Settings > Authorized domains.",
  "auth/operation-not-allowed": "Este método de login não está ativado no Firebase Console.",
  "permission-denied": "Sem permissão. Verifique se as regras do Firestore foram publicadas e se você está logado.",
  unavailable: "Serviço indisponível no momento. Tente novamente.",
  "not-found": "Item não encontrado.",
  unauthenticated: "Sessão expirada. Entre novamente.",
};

export function firebaseErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code;
  if (code && MESSAGES[code]) return MESSAGES[code];
  if (error instanceof Error && MESSAGES[error.message]) return MESSAGES[error.message];
  if (error instanceof Error && error.message) return error.message;
  return "Algo deu errado. Tente novamente.";
}
