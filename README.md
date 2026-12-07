# MarkFlix

**MarkFlix** é a sua biblioteca pessoal de filmes e séries: cadastre o que quer assistir, acompanhe o que está vendo e avalie o que já viu.

Feito com **Next.js (App Router) + TypeScript + Tailwind CSS**, **Firebase Authentication** (Google e e-mail/senha) e **Cloud Firestore** (dados em `users/{uid}/titles`, isolados por usuário).

## Funcionalidades

- Login com Google e e-mail/senha, rotas protegidas e botão de sair
- Cadastro de títulos (nome, tipo, gênero, ano, plataforma, pôster, nota, observações, prioridade)
- Status: Quero assistir, Assistindo, Assistido (séries com temporada e episódio atuais)
- Cards em tempo real (`onSnapshot`), com placeholder quando não há pôster
- Editar, excluir (com confirmação) e marcar como assistido pedindo a nota
- Busca por nome, filtros (tipo, status, gênero, plataforma, prioridade) e ordenação
- Painel de estatísticas
- Exportar/importar JSON (backup)
- Busca opcional de pôster e sinopse no TMDB
- Tema escuro por padrão com alternância claro/escuro

## Estrutura

```
app/            páginas (/ e /login)
components/     componentes reutilizáveis
lib/            firebase.ts, titles-service.ts (acesso a dados), tmdb.ts, firebase-errors.ts
types/          tipos e constantes
firestore.rules regras de segurança
```

## 1. Criar o projeto no Firebase

1. Acesse o [Firebase Console](https://console.firebase.google.com/) e clique em **Adicionar projeto**.
2. Dê um nome (ex.: `markflix`) e conclua o assistente (o Google Analytics é opcional).

## 2. Ativar Authentication

1. No menu, vá em **Build > Authentication > Vamos começar**.
2. Aba **Sign-in method**: ative **E-mail/senha** e **Google** (escolha um e-mail de suporte para o Google).

## 3. Ativar o Firestore

1. Vá em **Build > Firestore Database > Criar banco de dados**.
2. Escolha a região (ex.: `southamerica-east1`) e inicie em **modo de produção**.

## 4. Copiar as credenciais

1. **Configurações do projeto** (engrenagem) > **Geral** > **Seus apps** > ícone **Web `</>`**.
2. Registre o app (ex.: `markflix-web`) e copie os valores do objeto `firebaseConfig`.
3. Na raiz do projeto:

   ```bash
   cp .env.example .env.local
   ```

4. Preencha o `.env.local`:

   | Variável | Origem |
   | --- | --- |
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
   | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |
   | `NEXT_PUBLIC_TMDB_API_KEY` | *(opcional)* chave v3 do [TMDB](https://www.themoviedb.org/settings/api) |

> O `.env.local` já está no `.gitignore`. Nunca o envie ao GitHub.

## 5. Publicar as regras do Firestore

**Pelo console:** Firestore Database > aba **Regras** > cole o conteúdo de [`firestore.rules`](firestore.rules) > **Publicar**.

**Ou pela CLI:**

```bash
npm i -g firebase-tools
firebase login
firebase init firestore   # escolha o projeto e mantenha firestore.rules
firebase deploy --only firestore:rules
```

As regras permitem leitura e escrita em `users/{uid}/**` somente para o usuário autenticado dono do `uid`; todo o resto é bloqueado.

## 6. Rodar localmente

```bash
npm install && npm run dev
```

Abra http://localhost:3000. (`localhost` já vem autorizado no Firebase Authentication.)

## 7. Subir no GitHub

```bash
git remote add origin https://github.com/SEU_USUARIO/markflix.git
git branch -M main
git push -u origin main
```

Crie antes o repositório vazio `markflix` em https://github.com/new (sem README, sem .gitignore). Com a GitHub CLI: `gh repo create markflix --private --source=. --remote=origin --push`.

## 8. Deploy na Vercel

1. Em [vercel.com/new](https://vercel.com/new), clique em **Import** no repositório `markflix`.
2. O framework **Next.js** é detectado automaticamente.
3. Abra **Environment Variables** (ou depois: **Settings > Environment Variables**) e cadastre, uma a uma, todas as variáveis do `.env.local`:
   `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` e, se quiser, `NEXT_PUBLIC_TMDB_API_KEY`.
4. Clique em **Deploy**. Se alterar variáveis depois, faça um **Redeploy**.

### Autorizar o domínio da Vercel (obrigatório para o login com Google)

1. Copie o domínio do deploy (ex.: `markflix.vercel.app`, sem `https://`).
2. Firebase Console > **Authentication > Settings > Authorized domains > Add domain**.
3. Cole o domínio e salve. Faça o mesmo para domínios personalizados. Sem isso aparece o erro `auth/unauthorized-domain`.

## Backup (JSON)

- **Exportar JSON** baixa um arquivo `markflix-backup-AAAA-MM-DD.json`.
- **Importar JSON** adiciona os títulos do arquivo à sua lista (não apaga os existentes).

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run start` | serve o build |
| `npm run lint` | ESLint |
