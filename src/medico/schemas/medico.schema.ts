import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MedicoDocument = HydratedDocument<Medico>;

export const ESPECIALIDADES = [
  'Cardiologia',
  'Ortopedia',
  'Pediatria',
  'Clínica Geral',
] as const;

@Schema({ collection: 'medicos', timestamps: true })
export class Medico {
  @Prop({ type: String, required: true, unique: true, trim: true })
  crm: string;

  @Prop({ type: String, required: true, trim: true })
  nome: string;

  @Prop({ type: String, required: true, enum: ESPECIALIDADES })
  especialidade: string;

  @Prop({ type: Number, required: true, min: 0 })
  valorConsulta: number;
}

export const MedicoSchema = SchemaFactory.createForClass(Medico);