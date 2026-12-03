# CatBook

Aplicação web full-stack desenvolvida para a disciplina de Desenvolvimento Web, que permite aos usuários explorar raças de gatos integradas à **The Cat API**, gerenciar uma lista pessoal de gatos favoritos e, para administradores, visualizar os usuários cadastrados no sistema.

## Funcionalidades

- **Autenticação e Cadastro:** Criação de conta e login com validação de dados no servidor e senhas criptografadas com `bcrypt`.
- **Catálogo de Raças (`/gatos`):** Consumo da **The Cat API** para exibição de raças de gatos com carregamento otimizado (`loading="lazy"`).
- **Favoritos (`/favoritos`):** Adição e remoção assíncrona de gatos favoritos via `fetch` API, atualizando o DOM em tempo real sem recarregar a página.
- **Painel Administrativo (`/admin`):** Listagem de usuários cadastrados (ID, nome, e-mail, perfil de acesso e data de cadastro), protegida por controle de acesso baseado em papel (RBAC).
- **Interface Responsiva:** Layout adaptável para desktop e dispositivos móveis (incluindo transformação da tabela administrativa em cartões no mobile).

## Arquitetura e Tecnologias

- **Backend:** Node.js, Express, `express-session`, `dotenv`, `bcrypt`
- **Frontend:** EJS (Embedded JavaScript Templates), HTML5 semântico, CSS3 responsivo e JavaScript (Fetch API)
- **Banco de Dados:** PostgreSQL (executado via Docker)
- **API Externa:** The Cat API
- **Protocolo:** HTTPS com certificado autoassinado localmente

## Segurança e Autenticação

- **Senhas:** Armazenadas exclusivamente como hash utilizando `bcrypt` (nunca em texto puro).
- **Sessões:** Gerenciadas no servidor com `express-session`, utilizando `req.session.regenerate()` no login e destruição da sessão com limpeza de cookie no logout.
- **Middlewares (Guards):**
  - `isAuthenticated`: Bloqueia requisições não autenticadas (`401` / redirecionamento para login).
  - `isAuthorized`: Garante controle de acesso baseado em papel (**RBAC**), permitindo apenas administradores na rota `/admin`, complementado por revalidação no `adminService` (`403 Forbidden`).

## Pré-requisitos

Antes de começar, certifique-se de ter instalado em sua máquina:

- [Node.js](https://nodejs.org/) (v18 ou superior)
- [Docker](https://www.docker.com/) e Docker Compose
- [mkcert](https://github.com/FiloSottile/mkcert) para geração do certificado SSL/TLS local
- Uma chave de acesso gratuita da [The Cat API](https://thecatapi.com/)

## Como Executar o Projeto

### 1. Clonar o repositório e instalar as dependências

```bash
git clone https://github.com/mvsilvass/catbook.git
cd catbook
npm install
```

### 2. Configurar o ambiente (`.env`)

Na raiz do projeto, renomeie o arquivo `.env.example` para `.env`. Para o sistema funcionar, é obrigatório alterar a variável `CAT_API_KEY` colocando uma chave criada diretamente no site da The Cat API. Depois, se precisar, você também pode alterar as portas e as outras variáveis diretamente no `.env`.

### 3. Subir o banco de dados PostgreSQL via Docker

Inicie o container do PostgreSQL configurado no projeto:

```bash
docker compose up -d
```

### 4. Gerar os certificados HTTPS locais (`mkcert`)

Como a aplicação sobe um servidor **HTTPS** e os certificados locais não são versionados no GitHub, é necessário gerá-los na máquina antes de iniciar o servidor:

1. **Instale o `mkcert`** (caso ainda não tenha) seguindo o guia oficial do projeto: [github.com/FiloSottile/mkcert](https://github.com/FiloSottile/mkcert)

2. **Crie a pasta `certs` na raiz do projeto, instale a Autoridade Certificadora (CA) local e gere os certificados dentro dela:**

   ```bash
   mkdir -p certs
   mkcert -install
   mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1
   ```

   *(Certifique-se de que os dois arquivos gerados, `key.pem` e `cert.pem`, estejam dentro da pasta `certs/` na raiz do projeto.)*

### 5. Iniciar a aplicação

```bash
npm start
```

Após iniciar, se você não alterou a porta padrão no `.env`, acesse no navegador:

```text
https://localhost:3000
```

## Usuário Administrador de Teste

O banco de dados já possui um usuário administrador pré-cadastrado para testes da rota `/admin`:

- **Perfil:** Administrador (`is_admin = true`)
- **E-mail:** `admin@catbook.com`
- **Senha:** `admin123`

Novos usuários criados pela tela `/cadastro` recebem por padrão o perfil de **Usuário comum** (`is_admin = false`).

## Estrutura de Pastas

```text
catbook/
├── certs/                  # Certificados SSL/TLS locais
├── public/                 # Estilos, imagens e ícones
├── src/
│   ├── data/               # Conexão com o banco de dados
│   ├── guards/
│   │   └── authGuard.js    # Guards de autenticação e permissão
│   ├── mappers/
│   │   └── catsMapper.js   # Mapeamento e formatação de dados dos gatos
│   ├── routes/             # Rotas da aplicação
│   ├── services/           # Regras de negócio e acesso a dados
│   ├── utils/
│   │   └── cardThemes.js   # Temas visuais dos cards
│   ├── views/              # Templates EJS
│   └── index.js            # Entrada da app e servidor HTTPS
├── .env.example            # Modelo de variáveis de ambiente
├── docker-compose.yml      # Banco PostgreSQL no Docker
└── package.json            # Dependências e scripts
```

## Rotas da Aplicação

### Autenticação (`authRoutes.js`)

| Método | Rota            | Descrição                                             | Acesso      |
| :----- | :-------------- | :---------------------------------------------------- | :---------- |
| `GET`  | `/` ou `/login` | Renderiza a página de login                           | Público     |
| `POST` | `/login`        | Autentica o usuário e cria a sessão                   | Público     |
| `GET`  | `/cadastro`     | Renderiza a página de cadastro                        | Público     |
| `POST` | `/cadastro`     | Registra um novo usuário com senha em hash (`bcrypt`) | Público     |
| `POST` | `/logout`       | Destrói a sessão e limpa o cookie                     | Autenticado |

### Catálogo de Gatos (`catsRoutes.js`)

| Método | Rota     | Descrição                                      | Acesso      |
| :----- | :------- | :--------------------------------------------- | :---------- |
| `GET`  | `/gatos` | Lista as raças de gatos obtidas da The Cat API | Autenticado |

### Favoritos (`favoritesRoutes.js`)

| Método   | Rota                | Descrição                                                | Acesso      |
| :------- | :------------------ | :------------------------------------------------------- | :---------- |
| `GET`    | `/favoritos`        | Renderiza a página com os gatos favoritados pelo usuário | Autenticado |
| `PUT`    | `/favoritos`        | Adiciona um gato na lista de favoritos do usuário       | Autenticado |
| `DELETE` | `/favoritos/:catId` | Remove um gato dos favoritos do usuário                  | Autenticado |

### Administração (`adminRoutes.js`)

| Método | Rota     | Descrição                                      | Acesso        |
| :----- | :------- | :--------------------------------------------- | :------------ |
| `GET`  | `/admin` | Lista todos os usuários cadastrados no sistema | Administrador |

---