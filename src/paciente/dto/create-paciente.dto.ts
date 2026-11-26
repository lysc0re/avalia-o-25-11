export class CreatePacienteDto {
  cpf: string;
  nome: string;
  idade: number;
  convenio?: 'Particular' | 'Unimed' | 'Bradesco' | 'SUS';
  ativo?: boolean;
}