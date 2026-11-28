# ADJ'S Imóveis — Plataforma Imobiliária

Portal imobiliário integrado em tempo real à API da AoCubo, com painel administrativo Master, área do corretor (calculadoras PRICE/SAC, comparador de imóveis, gerador de pitch para WhatsApp), sistema de favoritos e autenticação via Supabase.

---

## Stack Tecnológica

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Recharts, Wouter
- **Backend / API Serverless:** Express (`api/index.ts`) rodando na Vercel
- **Autenticação e Banco:** Supabase
- **E-mail (Formulário de Contato):** Resend
- **Hospedagem:** Vercel

---

## Variáveis de Ambiente

Copie `.env.example` para `.env` (desenvolvimento local) ou configure na **Vercel → Project Settings → Environment Variables**:

| Variável | Obrigatória | Descrição |
|---|---|---|
| `VITE_SUPABASE_URL` | Sim | URL do projeto no Supabase (`Project Settings → API`) |
| `VITE_SUPABASE_ANON_KEY` | Sim | Chave pública `anon` do Supabase (`Project Settings → API`) |
| `RESEND_API_KEY` | Opcional | Chave da API do [Resend](https://resend.com) para disparo de e-mails no formulário `/api/contact` |

---

## Como Rodar Localmente

```bash
npm install --legacy-peer-deps
npm run dev
```

Para gerar o build de produção:

```bash
npm run build
```

---

## Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) e clique em **Add New → Project**.
2. Importe este repositório do GitHub.
3. Em **Environment Variables**, cadastre `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (e opcionalmente `RESEND_API_KEY`).
4. Clique em **Deploy**.

### Domínio Próprio (ex: `adjsimoveis.com.br`)

1. Na Vercel, vá em **Project Settings → Domains → Add** e informe o domínio.
2. Configure no provedor de DNS (ex: Registro.br) os registros **A** (`76.76.21.21`) e **CNAME** (`cname.vercel-dns.com`) indicados pela Vercel.
3. O certificado SSL (HTTPS) é ativado automaticamente.

---

## Painel Master e Permissões

- O acesso ao painel Master é liberado para o e-mail proprietário configurado em `client/src/contexts/AuthContext.tsx` (`galdinojc.jc@gmail.com`) ou para qualquer usuário no Supabase que possua `user_metadata.role` igual a `"admin"` ou `"master"`.
- Para alterar contatos exibidos no site (WhatsApp e e-mail), consulte os componentes em `client/src/components/Header.tsx`, `client/src/components/Footer.tsx` e as páginas em `client/src/pages/`.
