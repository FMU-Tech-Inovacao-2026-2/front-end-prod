import { beforeEach, describe, expect, test } from 'vitest'
import { criarApiAltaDemonstracao, PACIENTE_DEMONSTRACAO, reiniciarDemonstracao, SUMARIOS_DEMONSTRACAO, TERMO_DEMONSTRACAO } from './demonstracao'

beforeEach(() => {
  sessionStorage.clear()
  reiniciarDemonstracao()
})

describe('API de demonstração', () => {
  test('item editado na revisão chega ao plano marcado como editado, e os outros não', async () => {
    const api = criarApiAltaDemonstracao()
    const extracao = await api.criarExtracao({ origem: 'base', paciente_id: PACIENTE_DEMONSTRACAO.id, sumario_id: SUMARIOS_DEMONSTRACAO[0].id })
    const [primeira, segunda, ...resto] = extracao.sugestoes.filter((item) => item.origem_verificada)

    const plano = await api.aprovarExtracao(extracao.id, {
      itens_aprovados: [primeira.id, segunda.id],
      itens_reprovados: resto.map((item) => ({ id: item.id, motivo: 'Fora do escopo deste teste.' })),
      sugestoes_editadas: [{ id: primeira.id, titulo: 'Título ajustado', descricao: primeira.descricao }],
      aceite: { versao_termo: TERMO_DEMONSTRACAO.versao, declaracoes: TERMO_DEMONSTRACAO.declaracoes.map((item) => item.id) },
    })

    expect(plano.itens.find((item) => item.id === primeira.id)).toMatchObject({ titulo: 'Título ajustado', editado: true })
    expect(plano.itens.find((item) => item.id === segunda.id)?.editado).toBe(false)
  })
})
