# 📱 CarbonTrace Mobile — Monitoramento de Desmatamento via Satélite

> **Global Solution 2026/1 — FIAP**
> Disciplina: Mobile Application Development with React Native
> 2º Ano — Análise e Desenvolvimento de Sistemas — Turma 2TDSPG

---

## 📑 Sumário

- [👥 Integrantes](#-integrantes)
- [📋 Sobre o App](#-sobre-o-app)
- [🏗️ Arquitetura](#️-arquitetura)
- [📱 Telas](#-telas)
- [⚙️ Tecnologias](#️-tecnologias)
- [🚀 How To — Executar Localmente](#-how-to--executar-localmente)
- [🔗 Links](#-links)

---

## 👥 Integrantes

| Nome | RM | Turma |
|---|---|---|
| Gabriel Neris Losano | RM564093 | 2TDSPG |
| João Vitor Biribilli Ravelli | RM565594 | 2TDSPG |
| Pedro de Matos Previtali | RM564184 | 2TDSPG |
| Pietro Paranhos Wilhelm | RM561378 | 2TDSPG |
| Felipe Monte de Sousa | RM562019 | 2TDSPG |

---

## 📋 Sobre o App

O **CarbonTrace Mobile** é o aplicativo React Native do sistema de monitoramento de desmatamento via satélite. Consome a API Java Spring Boot e permite que analistas e fiscais acompanhem alertas, ocorrências e análises de desmatamento em tempo real diretamente pelo celular.

### 🎯 Funcionalidades

- Login e cadastro de usuários
- Dashboard com estatísticas em tempo real
- Listagem e detalhe de alertas com filtro por nível de criticidade
- Listagem e detalhe de regiões monitoradas com filtro por estado
- Registro e listagem de ocorrências em campo
- Listagem de análises de desmatamento com filtro por status
- Visualização de imagens satelitais com imagens locais simuladas
- Listagem de satélites com estatísticas
- Geração e listagem de relatórios ambientais
- Listagem de órgãos ambientais com filtro por tipo
- Perfil do usuário com edição de dados
- Ações rápidas para navegação entre módulos

---

## 🏗️ Arquitetura

```
src/
├── api/
│   └── api.ts                    # Serviços e integração com API Java
├── assets/
│   └── img/                      # Imagens locais satelitais
├── components/
│   ├── AcoesRapidas/             # Componente de ações rápidas
│   └── footer/                   # Componente de rodapé
├── screens/
│   ├── Login/                    # Tela de login
│   ├── Cadastro/                 # Tela de cadastro
│   ├── Home/                     # Dashboard principal
│   ├── Alertas/                  # Lista e detalhe de alertas
│   ├── AlertaDetalhe/            # Detalhe do alerta
│   ├── Regioes/                  # Lista de regiões
│   ├── RegiaoDetalhe/            # Detalhe da região
│   ├── Ocorrencias/              # Lista de ocorrências
│   ├── NovaOcorrencia/           # Formulário de nova ocorrência
│   ├── Analise/                  # Lista de análises
│   ├── ImagensSatelitais/        # Lista de imagens satelitais
│   ├── Satelites/                # Lista de satélites
│   ├── Relatorios/               # Lista e criação de relatórios
│   ├── OrgaosAmbientais/         # Lista de órgãos ambientais
│   ├── Perfil/                   # Perfil do usuário
│   └── EditarPerfil/             # Edição do perfil
├── theme/
│   └── themes.ts                 # Design system (cores, tipografia, espaçamento)
└── types/
    └── index.ts                  # Tipos TypeScript da API
```

### Fluxo de Dados

```
Tela → Service (api.ts) → API Java (Railway) → Banco Oracle
```

---

## 📱 Telas

| Tela | Descrição |
|---|---|
| Login | Autenticação por e-mail cadastrado no banco |
| Cadastro | Criação de nova conta com tipo de usuário |
| Home | Dashboard com stats, alertas e ocorrências recentes |
| Alertas | Lista com filtro por nível de criticidade |
| AlertaDetalhe | Detalhes completos do alerta e análise vinculada |
| Regiões | Lista com filtro por estado |
| RegiaoDetalhe | Detalhes da região com coordenadas |
| Ocorrências | Lista com filtro por região |
| Nova Ocorrência | Formulário com máscara de data e seleção de região/usuário |
| Análises | Lista com filtro por status de alerta |
| Imagens Satelitais | Lista com imagens locais e filtro por satélite |
| Satélites | Lista com estatísticas de altitude média |
| Relatórios | Lista e criação de relatórios com período |
| Órgãos Ambientais | Lista com filtro por tipo (Federal, Estadual, Municipal, ONG) |
| Perfil | Dados do usuário logado com logout |
| Editar Perfil | Edição de nome, email, tipo e senha |

---

## ⚙️ Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| React Native | 0.76 | Framework mobile |
| Expo | SDK 54 | Plataforma de desenvolvimento |
| TypeScript | 5.x | Tipagem estática |
| React Navigation | 7.x | Navegação entre telas |
| @expo/vector-icons | 15.x | Ícones (Ionicons) |
| expo-status-bar | — | Barra de status |

---

## 🚀 How To — Executar Localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) 18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Android Studio](https://developer.android.com/studio) ou dispositivo físico
- App **Expo Go** instalado no celular (opcional)

### 1. Clone o repositório

```bash
git clone https://github.com/GS-fiaps/CarbonTrace-mobile.git
cd CarbonTrace-mobile
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure a URL da API

No arquivo `src/api/api.ts` configure o `BASE_URL`:

```typescript
// Emulador Android
const BASE_URL = 'http://10.0.2.2:8080';

// Dispositivo físico (mesmo Wi-Fi)
const BASE_URL = 'http://SEU_IP_LOCAL:8080';

// Deploy Railway (produção)
const BASE_URL = 'https://carbontrace-api-production.up.railway.app';
```

### 4. Execute o app

```bash
npx expo start
```

Escolha a plataforma:
- Pressione `a` para Android (emulador)
- Pressione `i` para iOS (simulador)
- Escaneie o QR Code com o Expo Go (dispositivo físico)

### 5. Credenciais de teste

Use um e-mail cadastrado no banco de dados para fazer login:

```
E-mail: carlos.silva@carbontrace.com
Senha:  senha123
```

---

## 🔗 Links

| Recurso | Link |
|---|---|
| Repositório GitHub Mobile | 🔜 Adicionar link |
| API Java (Railway) | https://carbontrace-api-production.up.railway.app |
| Vídeo Demonstração | 🔜 Em breve |
| Vídeo Pitch | 🔜 Em breve |

---

> Desenvolvido com 💚 pela equipe CarbonTrace — FIAP 2026