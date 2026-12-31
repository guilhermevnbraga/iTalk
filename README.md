# iTalk

<div>
    <img alt="GitHub commit activity" src="https://img.shields.io/github/commit-activity/t/guilhermevnbraga/iTalk">
    <img alt="Último commit" src="https://img.shields.io/github/last-commit/guilhermevnbraga/iTalk">
    <img alt="Tamanho do repositório" src="https://img.shields.io/github/repo-size/guilhermevnbraga/iTalk">
    <img alt="Github contributors" src="https://img.shields.io/github/contributors/guilhermevnbraga/iTalk">
    <img alt="GitHub top language" src="https://img.shields.io/github/languages/top/guilhermevnbraga/iTalk">
    <img alt="License" src="https://img.shields.io/github/license/guilhermevnbraga/iTalk">
</div>

## Sobre

O **iTalk** é uma rede social com posts, amigos e chat. O frontend usa **Next.js** com **Tailwind**, e o backend é uma API **Express** com **Prisma** e PostgreSQL. A interface fica em inglês e segue o tema claro ou escuro do sistema.

<p>
    <img alt="Feed" src="imgs/home.png" width="49%">
    <img alt="Chat" src="imgs/chat.png" width="49%">
</p>
<p>
    <img alt="Perfil" src="imgs/perfil.png" width="49%">
    <img alt="Feed no tema escuro" src="imgs/home-escuro.png" width="49%">
</p>

As capturas foram geradas com uma API simulada, sem banco de dados.

## Funcionalidades

- **Conta:** cadastro e login com senha criptografada (bcrypt) e sessão via NextAuth com JWT.
- **Posts:** texto, fotos, arquivos, local e humor, com curtidas, comentários e feed paginado por rolagem.
- **Perfil:** foto, banner, nome, usuário, senha e texto "About" editáveis, além das abas de posts e amigos.
- **Amigos:** busca de usuários por nome, adicionar e remover amigos.
- **Chat:** conversa entre amigos com mensagens novas em tempo real via Socket.io e status online.

## Tecnologias Utilizadas

- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS, NextAuth, socket.io-client
- **Backend:** Node.js, Express, Prisma, PostgreSQL, Socket.io, JWT, Multer, bcrypt

## Limitações

- Fotos de perfil, imagens e anexos de posts ficam no banco como `Bytes` e voltam em base64 nas respostas. Para um volume maior, o certo seria guardar os arquivos em um storage e salvar só a URL.
- O schema do Prisma está à frente das migrations (curtidas e comentários não têm migration), por isso o `migrate dev` do passo 2 gera a migration que falta.
- O estado online é gravado no login e no logout, então uma sessão fechada sem logout continua como online.

## Como Executar o Projeto localmente

### Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL

### Passos

1. Clone o repositório:

    ```bash
    git clone https://github.com/guilhermevnbraga/iTalk.git
    cd iTalk
    ```

2. Configure o backend:

    ```bash
    cd italkserver
    cp .env.example .env
    npm install
    npx prisma migrate dev
    npm run server
    ```

    Preencha no `.env` as duas URLs do PostgreSQL, o `JWT_SECRET` e as origens aceitas em `ALLOWED_ORIGINS`. A API sobe em `http://localhost:3001`.

3. Configure o frontend em outro terminal:

    ```bash
    cd italk
    cp .env.example .env.local
    npm install
    npm run dev
    ```

    Em `.env.local`, `NEXT_PUBLIC_DB_URL` aponta para a API e `NEXTAUTH_SECRET` é um segredo qualquer.

4. Acesse `http://localhost:3000`.
