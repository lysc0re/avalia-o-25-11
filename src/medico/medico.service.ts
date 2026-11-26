import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, isValidObjectId, Model } from 'mongoose';
import { CreateMedicoDto } from './dto/create-medico.dto';
import { FilterMedicoDto } from './dto/filter-medico.dto';
import { Medico, MedicoDocument } from './schemas/medico.schema';

@Injectable()
export class MedicoService {
  private readonly logger = new Logger(MedicoService.name);

  constructor(
    @InjectModel(Medico.name)
    private readonly medicoModel: Model<MedicoDocument>,
  ) {}

  async create(dto: CreateMedicoDto): Promise<MedicoDocument> {
    try {
      const medico = await this.medicoModel.create(dto);
      this.logger.log(`Médico criado com sucesso: ${medico._id}`);
      return medico;
    } catch (err: any) {
      this.handleMongooseError(err, 'CRM já cadastrado.');
    }
  }

  async findAll(query: FilterMedicoDto) {
    const filter: FilterQuery<MedicoDocument> = {};

    if (query.especialidade) {
      filter.especialidade = query.especialidade;
    }

    if (query.minValor !== undefined || query.maxValor !== undefined) {
      filter.valorConsulta = {};
      if (query.minValor !== undefined) {
        filter.valorConsulta.$gte = Number(query.minValor);
      }
      if (query.maxValor !== undefined) {
        filter.valorConsulta.$lte = Number(query.maxValor);
      }
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Number(query.limit) || 10);
    const sort = query.sort || '-createdAt';

    const [data, total] = await Promise.all([
      this.medicoModel
        .find(filter)
        .select('-__v')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.medicoModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<MedicoDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`ID inválido: ${id}`);
    }

    const medico = await this.medicoModel.findById(id).select('-__v').exec();

    if (!medico) {
      throw new NotFoundException(`Médico com ID ${id} não encontrado.`);
    }

    return medico;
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

    this.logger.error(`Erro inesperado ao persistir médico: ${err?.message}`, err?.stack);
    throw err;
  }
}