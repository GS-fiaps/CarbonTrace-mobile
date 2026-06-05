# 📱 CarbonTrace Mobile — Monitoramento de Desmatamento via Satélite

> **Global Solution 2026/1 — FIAP**
> Disciplina: Mobile Application Development with React Native
> 2º Ano — Análise e Desenvolvimento de Sistemas — Turma 2TDSPG

---

## 📑 Sumário

- [👥 Integrantes](#-integrantes)
- [📋 Sobre o App](#-sobre-o-app)
- [🌿 Cálculo de Carbono](#-cálculo-de-carbono)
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

- Login e cadastro de usuários com autenticação via banco de dados
- Dashboard com estatísticas em tempo real e estimativa de CO₂
- Listagem e detalhe de alertas com filtro por nível de criticidade
- **Emissão manual de alertas** a partir de análises satelitais
- Listagem e detalhe de regiões monitoradas com filtro por estado
- Registro, listagem e detalhe de ocorrências em campo
- **Registro de novas análises satelitais** com preview automático de status e carbono
- Listagem e detalhe de análises com filtro por status e **emissão de alerta integrada**
- Visualização de imagens satelitais com filtro por satélite
- Listagem de satélites com estatísticas
- Geração, listagem e detalhe de relatórios ambientais com cálculo de CO₂ do período
- Listagem de órgãos ambientais com filtro por tipo
- Perfil do usuário com edição de dados e logout
- Ações rápidas para navegação entre todos os módulos

---

## 🌿 Cálculo de Carbono

O CarbonTrace rastreia não apenas o desmatamento, mas o impacto ambiental em toneladas de CO₂ estimadas liberadas. O cálculo segue a metodologia do INPE:
CO₂ estimado = área_desmatada_km² × 100 ha/km² × 150 tC/ha
= área_desmatada_km² × 15.000 toneladas

| Tela | Como aparece |
|---|---|
| Home | Total de CO₂ de todas as ocorrências registradas |
| Ocorrência Detalhe | CO₂ da ocorrência específica em destaque |
| Análises | CO₂ por análise na lista + total no resumo |
| Análise Detalhe | CO₂ da análise com área em hectares |
| Relatório Detalhe | CO₂ total das análises do período do relatório |
| Nova Análise | Preview em tempo real antes de salvar |

---

## 🏗️ Arquitetura
src/
├── api/
│   └── api.ts                      # Serviços e integração com API Java
├── assets/
│   └── img/                        # Imagens locais satelitais
├── components/
│   ├── AcoesRapidas/               # Componente de ações rápidas reutilizável
│   └── footer/                     # Componente de rodapé
├── screens/
│   ├── Login/
│   ├── Cadastro/
│   ├── Home/
│   ├── Alertas/                    # Lista + FAB novo alerta
│   ├── AlertaDetalhe/
│   ├── NovoAlerta/                 # Formulário de novo alerta
│   ├── Regioes/
│   ├── RegiaoDetalhe/
│   ├── Ocorrencias/
│   ├── OcorrenciaDetalhe/          # Com cálculo de CO₂
│   ├── NovaOcorrencia/
│   ├── Analise/                    # Lista + FAB nova análise
│   ├── AnaliseDetalhe/             # Com CO₂ e botão emitir alerta
│   ├── NovaAnalise/                # Formulário com preview de status e CO₂
│   ├── ImagensSatelitais/
│   ├── Satelites/
│   ├── Relatorios/
│   ├── RelatorioDetalhe/           # Com CO₂ do período
│   ├── NovoRelatorio/
│   ├── OrgaosAmbientais/
│   ├── Perfil/
│   └── EditarPerfil/
├── theme/
│   └── themes.ts
└── types/
└── index.ts

### Fluxo de Dados
Tela → Service (api.ts) → API Java (Railway) → Banco Oracle

### Fluxo Principal do Sistema
Satélite captura imagem
↓
Nova Análise → calcula status e CO₂ automaticamente
↓
Status ATENCAO/CRITICO/EMERGENCIA?
↓
Emitir Alerta (manual via AnaliseDetalhe ou NovoAlerta)
↓
Órgãos Ambientais notificados

### Navegação
Login ──→ Cadastro
↓
Home
├── Alertas ──→ AlertaDetalhe
│         └──→ NovoAlerta
├── Regiões ──→ RegiaoDetalhe
├── Ocorrências ──→ OcorrenciaDetalhe
│             └──→ NovaOcorrencia
├── Análises ──→ AnaliseDetalhe ──→ [Emitir Alerta]
│           └──→ NovaAnalise
├── Imagens Satelitais
├── Satélites
├── Relatórios ──→ RelatorioDetalhe
│             └──→ NovoRelatorio
├── Órgãos Ambientais
└── Perfil ──→ EditarPerfil

---

## 📱 Telas

| # | Tela | Descrição | API |
|---|---|---|---|
| 1 | Login | Autenticação por e-mail | `GET /usuarios` |
| 2 | Cadastro | Criação de conta com tipo de usuário | `POST /usuarios` |
| 3 | Home | Dashboard com stats, CO₂ total e recentes | Múltiplos endpoints |
| 4 | Alertas | Lista com filtro por criticidade | `GET /alertas` |
| 5 | AlertaDetalhe | Detalhes completos do alerta | `GET /alertas/{id}` |
| 6 | NovoAlerta | Formulário com seleção de análise e nível auto | `POST /alertas` |
| 7 | Regiões | Lista com filtro por estado | `GET /regioes` |
| 8 | RegiaoDetalhe | Detalhes com coordenadas geográficas | `GET /regioes/{id}` |
| 9 | Ocorrências | Lista com filtro por região | `GET /ocorrencias` |
| 10 | OcorrenciaDetalhe | Detalhes + CO₂ estimado da área | `GET /ocorrencias/{id}` |
| 11 | Nova Ocorrência | Formulário com máscara de data | `POST /ocorrencias` |
| 12 | Análises | Lista com filtro, CO₂ por análise e total | `GET /analises` |
| 13 | AnaliseDetalhe | Detalhes, CO₂ e botão emitir alerta | `GET /analises/{id}` |
| 14 | Nova Análise | Formulário com preview de status e CO₂ | `POST /analises` |
| 15 | Imagens Satelitais | Lista com imagens locais | `GET /imagens-satelitais` |
| 16 | Satélites | Lista com altitude e agência | `GET /satelites` |
| 17 | Relatórios | Lista de relatórios gerados | `GET /relatorios` |
| 18 | RelatorioDetalhe | Detalhes + CO₂ total do período | `GET /relatorios/{id}` |
| 19 | Novo Relatório | Formulário com período de análise | `POST /relatorios` |
| 20 | Órgãos Ambientais | Lista com filtro por tipo | `GET /orgaos-ambientais` |
| 21 | Perfil | Dados do usuário logado com logout | — |
| 22 | Editar Perfil | Edição de nome, email, tipo e senha | `PUT /usuarios/{id}` |

---

## ⚙️ Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| React Native | 0.76 | Framework mobile |
| Expo | SDK 54 | Plataforma de desenvolvimento |
| TypeScript | 5.x | Tipagem estática |
| React Navigation | 7.x | Navegação entre telas (Stack) |
| @expo/vector-icons | 15.x | Ícones (Ionicons) |
| expo-status-bar | — | Barra de status |

---

## 📌 Enums utilizados

| Enum | Valores |
|---|---|
| TipoUsuario | `ADMIN` `ANALISTA` `FISCAL` |
| TipoOrgao | `FEDERAL` `ESTADUAL` `MUNICIPAL` `ONG` |
| StatusAlerta | `NORMAL` `ATENCAO` `CRITICO` `EMERGENCIA` |
| NivelCriticidade | `BAIXO` `MEDIO` `ALTO` `CRITICO` |
| StatusNotificacao | `PENDENTE` `ENVIADO` `CONFIRMADO` `FALHA` |

---

## 🚀 How To — Executar Localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) 18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Android Studio](https://developer.android.com/studio) ou dispositivo físico Android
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

// ── Deploy Railway (produção)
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
E-mail: carlos.silva@carbontrace.com
Senha:  senha123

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