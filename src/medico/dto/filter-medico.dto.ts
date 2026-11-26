export class FilterMedicoDto {
  especialidade?: string;
  minValor?: string;
  maxValor?: string;
  sort?: string; // Ex: "valorConsulta", "-nome"
  page?: string;
  limit?: string;
}