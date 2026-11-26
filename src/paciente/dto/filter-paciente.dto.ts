export class FilterPacienteDto {
  convenio?: string;
  nome?: string;
  sort?: string; // Ex: "nome", "-idade"
  page?: string;
  limit?: string;
}