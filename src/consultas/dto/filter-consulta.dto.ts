export class FilterConsultaDto {
  status?: string;
  minValor?: string;
  maxValor?: string;
  sort?: string; // Ex: "-valorCobrado", "codigoAtendimento"
  page?: string;
  limit?: string;
}