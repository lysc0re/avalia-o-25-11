import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { FilterConsultaDto } from './dto/filter-consulta.dto';
import { Consulta, ConsultaDocument } from './schemas/consulta.schema';

@Injectable()
export class ConsultaService {
  private readonly logger = new Logger(ConsultaService.name);

  constructor(
    @InjectModel(Consulta.name)
    private readonly consultaModel: Model<ConsultaDocument>,
  ) {}

  async create(dto: CreateConsultaDto): Promise<ConsultaDocument> {
    try {
      const consulta = await this.consultaModel.create(dto);
      this.logger.log(`Consulta criada com sucesso: ${consulta._id}`);
      return consulta;
    } catch (err: any) {
      this.handleMongooseError(err, 'Código de atendimento já cadastrado.');
    }
  }

  async findAll(query: FilterConsultaDto) {
    const filter: Record<string, any> = {};

    if (query.status) {
      filter.status = query.status;
    }

    if (query.minValor !== undefined || query.maxValor !== undefined) {
      filter.valorCobrado = {};
      if (query.minValor !== undefined) {
        filter.valorCobrado.$gte = Number(query.minValor);
      }
      if (query.maxValor !== undefined) {
        filter.valorCobrado.$lte = Number(query.maxValor);
      }
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Number(query.limit) || 10);
    const sort = query.sort || '-createdAt';

    const [data, total] = await Promise.all([
      this.consultaModel
        .find(filter)
        .select('-__v')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.consultaModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<ConsultaDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`ID inválido: ${id}`);
    }

    const consulta = await this.consultaModel
      .findById(id)
      .select('-__v')
      .exec();

    if (!consulta) {
      throw new NotFoundException(`Consulta com ID ${id} não encontrada.`);
    }

    return consulta;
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

    this.logger.error(`Erro inesperado ao persistir consulta: ${err?.message}`, err?.stack);
    throw err;
  }
}