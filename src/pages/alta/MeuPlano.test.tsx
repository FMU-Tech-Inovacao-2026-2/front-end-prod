import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, test } from 'vitest'
import { Rotas } from '../../App'
import { ApiProvider } from '../../api/ApiProvider'
import type { ApiAlta } from '../../api/alta'
import { AuthProvider } from '../../auth/AuthProvider'
import type { ClienteAuth } from '../../auth/tipos'
import { criarApiAltaFalsa, criarApisFalsas, PLANO_TESTE } from '../../test/altaFixtures'

function abrir(api: ApiAlta) {
  const auth: ClienteAuth = {
    modoDemonstracao: false,
    entrarComSenha: async () => ({ ok: false, mensagem: '' }),
    entrarDemonstracao: async () => ({ ok: false, mensagem: '' }),
    usuarioAtual: async () => ({ email: 'paciente@ficticio.test', perfil: 'paciente' }),
    tokenAtual: async () => 'token-paciente',
    sair: async () => undefined,
  }
  render(<AuthProvider cliente={auth}><ApiProvider apis={criarApisFalsas(api)}><MemoryRouter initialEntries={['/alta/meu-plano']}><Rotas /></MemoryRouter></ApiProvider></AuthProvider>)
}

describe('Plano de cuidados do paciente', () => {
  test('mostra somente o plano devolvido para a conta autenticada e sua fonte', async () => {
    const { api } = criarApiAltaFalsa()
    abrir(api)
    expect(await screen.findByRole('heading', { name: 'Meu plano de cuidados' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Furosemida 40 mg' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Medicamentos' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cuidados e retornos' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Avisos importantes' })).toBeInTheDocument()
    expect(screen.getAllByText('De onde veio esta informação?', { selector: 'summary' })).toHaveLength(4)
  })

  test('item ajustado pela equipe avisa que o trecho é o texto original do sumário', async () => {
    const editado = { ...PLANO_TESTE.itens[0], titulo: 'Furosemida 20 mg', editado: true }
    const { api } = criarApiAltaFalsa({ meuPlano: async () => ({ ...PLANO_TESTE, itens: [editado] }) })
    abrir(api)

    const item = (await screen.findByRole('heading', { name: 'Furosemida 20 mg' })).closest('li')!
    expect(within(item).getByText('Ajustado pela sua equipe')).toBeInTheDocument()
    expect(within(item).getByText(/A equipe ajustou este item depois de ler o sumário/)).toBeInTheDocument()
  })

  test('informa quando ainda não há plano aprovado', async () => {
    const { api } = criarApiAltaFalsa({ meuPlano: async () => null })
    abrir(api)
    expect(await screen.findByRole('heading', { name: 'Ainda não há um plano aprovado' })).toBeInTheDocument()
  })
})
