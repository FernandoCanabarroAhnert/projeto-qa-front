import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { vi } from 'vitest';
import { IColaboradorResponse } from '../../interfaces/colaborador-response';
import { TipoColaborador } from '../../types/tipo-colaborador';
import { ColaboradorDetailDialog } from './colaborador-detail-dialog';

describe('ColaboradorDetailDialog', () => {
  function criarColaborador(
    tipo: TipoColaborador,
    sobrescrever: Partial<IColaboradorResponse> = {}
  ): IColaboradorResponse {
    return {
      id: 1,
      matricula: '591724',
      nome: 'Fernando',
      salarioBase: 5000,
      adicionais: 300,
      salarioFinal: 5300,
      tipoColaborador: tipo,
      valorUnidadeProduzida: 0,
      quantidadeProduzida: 0,
      valorVendas: 0,
      porcentagemComissao: 0,
      ...sobrescrever,
    };
  }

  function criarComponente(data: Record<string, unknown>) {
    TestBed.configureTestingModule({
      imports: [ColaboradorDetailDialog],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(ColaboradorDetailDialog);
    fixture.detectChanges();
    return fixture;
  }

  function textoDoElemento(fixture: { nativeElement: HTMLElement }): string {
    return (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  function valorDoCampo(fixture: { nativeElement: HTMLElement }, rotulo: string): string | undefined {
    const itens = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.detail-item')
    );
    const item = itens.find((el) => el.querySelector('span')?.textContent?.trim() === rotulo);
    return item?.querySelector('strong')?.textContent?.trim();
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deve criar o componente', () => {
    const fixture = criarComponente({ colaborador: criarColaborador('PADRAO') });
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve exibir o título "Folha Individual"', () => {
    const fixture = criarComponente({ colaborador: criarColaborador('PADRAO') });
    expect(fixture.nativeElement.querySelector('h2')?.textContent?.trim()).toBe('Folha Individual');
  });

  it('deve expor os dados recebidos em data', () => {
    const colaborador = criarColaborador('PADRAO');
    const fixture = criarComponente({ colaborador });
    expect(fixture.componentInstance['data'].colaborador).toBe(colaborador);
  });

  describe('dados do colaborador', () => {
    it('deve exibir nome, matrícula e tipo de colaborador', () => {
      const fixture = criarComponente({ colaborador: criarColaborador('COMISSIONADO') });

      expect(valorDoCampo(fixture, 'Nome')).toBe('Fernando');
      expect(valorDoCampo(fixture, 'Matrícula')).toBe('591724');
      expect(valorDoCampo(fixture, 'Tipo de colaborador')).toBe('COMISSIONADO');
    });
  });

  describe('resumo salarial', () => {
    it('deve exibir salário-base e adicionais formatados em BRL', () => {
      const fixture = criarComponente({ colaborador: criarColaborador('PADRAO') });

      expect(valorDoCampo(fixture, 'Salário-base')).toContain('R$');
      expect(valorDoCampo(fixture, 'Salário-base')).toContain('5,000.00');
      expect(valorDoCampo(fixture, 'Adicionais')).toContain('300.00');
    });

    it('deve exibir o salário final formatado em BRL', () => {
      const fixture = criarComponente({ colaborador: criarColaborador('PADRAO') });
      const resultado = fixture.nativeElement.querySelector('.salary-result strong')?.textContent;

      expect(resultado).toContain('R$');
      expect(resultado).toContain('5,300.00');
    });
  });

  describe('composição salarial por tipo de colaborador', () => {
    it('COMISSIONADO deve exibir valor das vendas e percentual de comissão', () => {
      const fixture = criarComponente({
        colaborador: criarColaborador('COMISSIONADO', {
          valorVendas: 1000.5,
          porcentagemComissao: 2.5,
        }),
      });

      expect(valorDoCampo(fixture, 'Valor das vendas')).toContain('1,000.50');
      expect(valorDoCampo(fixture, 'Percentual de comissão')).toBe('2.5%');
    });

    it('COMISSIONADO não deve exibir campos de produção nem a mensagem de remuneração fixa', () => {
      const fixture = criarComponente({ colaborador: criarColaborador('COMISSIONADO') });
      const texto = textoDoElemento(fixture);

      expect(texto).not.toContain('Valor por unidade');
      expect(texto).not.toContain('Quantidade produzida');
      expect(texto).not.toContain('sem remuneração variável');
    });

    it('PRODUCAO deve exibir valor por unidade e quantidade produzida', () => {
      const fixture = criarComponente({
        colaborador: criarColaborador('PRODUCAO', {
          valorUnidadeProduzida: 10.5,
          quantidadeProduzida: 100,
        }),
      });

      expect(valorDoCampo(fixture, 'Valor por unidade')).toContain('10.50');
      expect(valorDoCampo(fixture, 'Quantidade produzida')).toBe('100');
    });

    it('PRODUCAO não deve exibir campos de comissão', () => {
      const fixture = criarComponente({ colaborador: criarColaborador('PRODUCAO') });
      const texto = textoDoElemento(fixture);

      expect(texto).not.toContain('Valor das vendas');
      expect(texto).not.toContain('Percentual de comissão');
    });

    it('PADRAO deve exibir a mensagem de remuneração fixa e nenhum campo variável', () => {
      const fixture = criarComponente({ colaborador: criarColaborador('PADRAO') });
      const texto = textoDoElemento(fixture);

      expect(texto).toContain('Colaborador sem remuneração variável.');
      expect(texto).not.toContain('Valor das vendas');
      expect(texto).not.toContain('Valor por unidade');
    });
  });

  describe('sem colaborador nos dados', () => {
    it('não deve exibir seções de detalhe quando colaborador não é informado', () => {
      const fixture = criarComponente({});
      const texto = textoDoElemento(fixture);

      expect(texto).toContain('Folha Individual');
      expect(texto).not.toContain('Dados do colaborador');
      expect(texto).not.toContain('Resumo salarial');
      expect(texto).not.toContain('Salário final');
    });
  });

  it('deve exibir o botão "Fechar"', () => {
    const fixture = criarComponente({ colaborador: criarColaborador('PADRAO') });
    const textos = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    ).map((b) => b.textContent?.trim());

    expect(textos).toContain('Fechar');
  });
});
