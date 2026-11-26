import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

export type ConsultaDocument = HydratedDocument<Consulta>;

export const STATUS_CONSULTA = ['Agendada', 'Realizada', 'Cancelada'] as const;

@Schema({ collection: 'consultas', timestamps: true })
export class Consulta {
  @Prop({ type: String, required: true, unique: true })
  codigoAtendimento: string;

  @Prop({ type: SchemaTypes.ObjectId, ref: 'Paciente', required: true })
  pacienteId: Types.ObjectId;

  @Prop({ type: SchemaTypes.ObjectId, ref: 'Medico', required: true })
  medicoId: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 0 })
  valorCobrado: number;

  @Prop({ type: String, enum: STATUS_CONSULTA, default: 'Agendada' })
  status: string;
}

export const ConsultaSchema = SchemaFactory.createForClass(Consulta);