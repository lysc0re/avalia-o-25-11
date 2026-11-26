export class CreateConsultaDto {
  codigoAtendimento: string;
  pacienteId: string;
  medicoId: string;
  valorCobrado: number;
  status?: 'Agendada' | 'Realizada' | 'Cancelada';
}