import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, isValidObjectId, Model } from 'mongoose';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { FilterPacienteDto } from './dto/filter-paciente.dto';
import { Paciente, PacienteDocument } from './schemas/paciente.schema';

@Injectable()
export class PacienteService {
  private readonly logger = new Logger(PacienteService.name);

  constructor(
    @InjectModel(Paciente.name)
    private readonly pacienteModel: Model<PacienteDocument>,
  ) {}

  async create(dto: CreatePacienteDto): Promise<PacienteDocument> {
    try {
      const paciente = await this.pacienteModel.create(dto);
      this.logger.log(`Paciente criado com sucesso: ${paciente._id}`);
      return paciente;
    } catch (err: any) {
      this.handleMongooseError(err, 'CPF já cadastrado.');
    }
  }

  async findAll(query: FilterPacienteDto) {
    const filter: FilterQuery<PacienteDocument> = {};

    if (query.convenio) {
      filter.convenio = query.convenio;
    }

    if (query.nome) {
      filter.nome = { $regex: query.nome, $options: 'i' };
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Number(query.limit) || 10);
    const sort = query.sort || '-createdAt';

    const [data, total] = await Promise.all([
      this.pacienteModel
        .find(filter)
        .select('-__v')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.pacienteModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<PacienteDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`ID inválido: ${id}`);
    }

    const paciente = await this.pacienteModel
      .findById(id)
      .select('-__v')
      .exec();

    if (!paciente) {
      throw new NotFoundException(`Paciente com ID ${id} não encontrado.`);
    }

    return paciente;
  }

  private handleMongooseError(err: any, duplicateMessage: string): never {
    if (err?.code === 11000) {
      this.logger.warn(`Erro de duplicidade (11000): ${JSON.stringify(err.keyValue)}`);
      throw new ConflictException(duplicateMessage);
    }

    if (err?.name === 'ValidationError') {
      this.logger.warn(`Erro de validação do Mongoose: ${err.message}`);
      throw new BadRequestException(err.message);
    }

    this.logger.error(`Erro inesperado ao persistir paciente: ${err?.message}`, err?.stack);
    throw err;
  }
}