import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PacienteDocument = HydratedDocument<Paciente>;

export const CONVENIOS = ['Particular', 'Unimed', 'Bradesco', 'SUS'] as const;

@Schema({ collection: 'pacientes', timestamps: true })
export class Paciente {
  @Prop({ type: String, required: true, unique: true, trim: true })
  cpf: string;

  @Prop({ type: String, required: true, trim: true })
  nome: string;

  @Prop({ type: Number, required: true, min: 0 })
  idade: number;

  @Prop({ type: String, enum: CONVENIOS, default: 'Particular' })
  convenio: string;

  @Prop({ type: Boolean, default: true })
  ativo: boolean;
}

export const PacienteSchema = SchemaFactory.createForClass(Paciente);