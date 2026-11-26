export class CreateMedicoDto {
  crm: string;
  nome: string;
  especialidade: 'Cardiologia' | 'Ortopedia' | 'Pediatria' | 'Clínica Geral';
  valorConsulta: number;
}