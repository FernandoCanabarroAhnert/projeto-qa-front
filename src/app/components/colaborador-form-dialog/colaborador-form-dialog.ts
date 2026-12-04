import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { TipoColaborador } from '../../types/tipo-colaborador';
import { provideNgxMask } from 'ngx-mask';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-colaborador-form-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatIconModule
  ],
  standalone: true,
  providers: [
    provideNgxMask(),
  ],
  templateUrl: './colaborador-form-dialog.html',
  styleUrl: './colaborador-form-dialog.css',
})
export class ColaboradorFormDialog implements OnInit {

  filtroColaboradores: { value: TipoColaborador | null, viewValue: string }[] = [
    { value: 'PADRAO', viewValue: 'Padrão' },
    { value: 'COMISSIONADO', viewValue: 'Comissionado' },
    { value: 'PRODUCAO', viewValue: 'Produção' }
  ]
  colaboradorForm: FormGroup = {} as FormGroup;

  protected readonly data = inject(MAT_DIALOG_DATA);
  protected readonly dialogRef = inject(MatDialogRef<ColaboradorFormDialog>);
  private readonly destroyRef = inject(DestroyRef);

  private readonly camposDependentesDoTipo = [
    'valorUnidadeProduzida',
    'quantidadeProduzida',
    'valorVendas',
    'porcentagemComissao',
  ];

  ngOnInit(): void {
    this.instanciarForm();
    if (this.data.action === 'atualizar' && this.data.colaborador) {
      this.colaboradorForm.patchValue({
        nome: this.data.colaborador.nome,
        matricula: this.data.colaborador.matricula,
        salarioBase: this.data.colaborador.salarioBase.toString().replace('.', ','),
        tipoColaborador: this.data.colaborador.tipoColaborador,
        valorUnidadeProduzida: this.data.colaborador.valorUnidadeProduzida != null
                              ? this.data.colaborador.valorUnidadeProduzida.toString().replace('.', ',')
                              : null,
        quantidadeProduzida: this.data.colaborador.quantidadeProduzida ?? null,
        valorVendas: this.data.colaborador.valorVendas ? `${this.data.colaborador.valorVendas}` : null,
        porcentagemComissao: this.data.colaborador.porcentagemComissao ? `${this.data.colaborador.porcentagemComissao}` : null,
      });
    }
  }

  get nome(): FormControl {
    return this.colaboradorForm.get('nome') as FormControl;
  }

  get matricula(): FormControl {
    return this.colaboradorForm.get('matricula') as FormControl;
  }

  get salarioBase(): FormControl {
    return this.colaboradorForm.get('salarioBase') as FormControl;
  }

  get tipoColaborador(): FormControl {
    return this.colaboradorForm.get('tipoColaborador') as FormControl;
  }

  get valorUnidadeProduzida(): FormControl {
    return this.colaboradorForm.get('valorUnidadeProduzida') as FormControl;
  }

  get quantidadeProduzida(): FormControl {
    return this.colaboradorForm.get('quantidadeProduzida') as FormControl;
  }

  get valorVendas(): FormControl {
    return this.colaboradorForm.get('valorVendas') as FormControl;
  }

  get porcentagemComissao(): FormControl {
    return this.colaboradorForm.get('porcentagemComissao') as FormControl;
  }

  handleSubmit() {
    if (!this.colaboradorForm.valid) {
      this.colaboradorForm.markAllAsTouched();
      return;
    }
    const data = this.mapearDadosFormulario();
    this.dialogRef.close(data);
  }

  private mapearDadosFormulario() {
    const dadosBase = {
      nome: this.nome.value,
      matricula: this.matricula.value,
      salarioBase: this.converterParaNumero(this.salarioBase.value),
      tipoColaborador: this.tipoColaborador.value,
    }
    if (this.tipoColaborador.value === 'COMISSIONADO') {
      return {
        ...dadosBase,
        valorVendas: this.converterParaNumero(this.valorVendas.value),
        porcentagemComissao: this.converterParaNumero(this.porcentagemComissao.value),
      }
    }
    else if (this.tipoColaborador.value === 'PRODUCAO') {
      return {
        ...dadosBase,
        valorUnidadeProduzida: this.converterParaNumero(this.valorUnidadeProduzida.value),
        quantidadeProduzida: this.quantidadeProduzida.value,
      }
    }
    else {
      return dadosBase;
    }
  }

  private converterParaNumero(valor: string | null): number | null {
    if (valor === null) {
      return null;
    }
    return Number(valor.replace(',', '.'));
  }

  onCurrencyInput(event: Event, formControl: FormControl): void {
    const input = event.target as HTMLInputElement;
    let value = input.value;
    value = value.replace(/[^\d,-]/g, '');
    value = value.replace(/(?!^)-/g, '');
    const parts = value.split(',');
    if (parts.length > 2) {
      value = parts[0] + ',' + parts.slice(1).join('');
    }
    if (value.includes(',')) {
      const [inteiro, decimal] = value.split(',');
      value = `${inteiro},${decimal.substring(0, 2)}`;
    }
    input.value = value;
    formControl.setValue(value, {
      emitEvent: false
    });
  }

  onIntegerInput(event: Event, formControl: FormControl): void {
    const input = event.target as HTMLInputElement;
    let value = input.value;
    value = value.replace(/[^\d-]/g, '');
    value = value.replace(/(?!^)-/g, '');
    input.value = value;
    formControl.setValue(value, {
      emitEvent: false
    });
  }

  private instanciarForm() {
    this.colaboradorForm = new FormGroup({
      nome: new FormControl<string>('', [Validators.required]),
      matricula: new FormControl<string>('', [Validators.required]),
      salarioBase: new FormControl<string | null>(null, [Validators.required, this.validarValorPositivo]),
      tipoColaborador: new FormControl<string>('PADRAO', [Validators.required]),
      valorUnidadeProduzida: new FormControl<string | null>(null, [
        this.validarCampoDoTipo('PRODUCAO', [this.validarValorPositivo]),
      ]),
      quantidadeProduzida: new FormControl<string | null>(null, [
        this.validarCampoDoTipo('PRODUCAO', [this.validarValorPositivo]),
      ]),
      valorVendas: new FormControl<string | null>(null, [
        this.validarCampoDoTipo('COMISSIONADO', [this.validarValorPositivo]),
      ]),
      porcentagemComissao: new FormControl<number | null>(null, [
        this.validarCampoDoTipo('COMISSIONADO', [this.validarPorcentagem]),
      ]),
    });

    // Trocar o tipo altera quais campos são obrigatórios, então os dependentes são revalidados.
    this.tipoColaborador.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.revalidarCamposDependentes());
  }

  private revalidarCamposDependentes(): void {
    this.camposDependentesDoTipo.forEach((nome) =>
      this.colaboradorForm.get(nome)?.updateValueAndValidity({ emitEvent: false })
    );
  }

  // Aplica as regras do campo somente quando o tipo atual é o tipo que o utiliza.
  // Campos de outros tipos ficam ocultos e não podem bloquear o envio.
  private validarCampoDoTipo(tipo: TipoColaborador, regras: ValidatorFn[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const tipoAtual = control.parent?.get('tipoColaborador')?.value;
      if (tipoAtual !== tipo) {
        return null;
      }
      const validador = Validators.compose([Validators.required, ...regras]);
      return validador ? validador(control) : null;
    };
  }

  private validarValorPositivo(control: AbstractControl): ValidationErrors | null {
    const valor = control.value;
    if (valor == null || valor === '') {
      return null;
    }
    const numero = Number(valor.toString().replace(',', '.'));
    return numero > 0 ? null : { min: true };
  }

  private validarPorcentagem(
    control: AbstractControl
  ): ValidationErrors | null {
    const valor = control.value;

    if (valor == null || valor === '') {
      return null;
    }

    const numero = Number(
      valor.toString().replace(',', '.')
    );

    return Number.isFinite(numero) && numero >= 0 && numero <= 100
      ? null
      : { porcentagemInvalida: true };
  }

}
