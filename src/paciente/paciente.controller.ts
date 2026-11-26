import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { FilterPacienteDto } from './dto/filter-paciente.dto';
import { PacienteService } from './paciente.service';

@Controller('pacientes')
export class PacienteController {
  constructor(private readonly pacienteService: PacienteService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreatePacienteDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const paciente = await this.pacienteService.create(dto);
    res.setHeader('Location', `/pacientes/${paciente._id}`);
    return paciente;
  }

  @Get()
  findAll(@Query() query: FilterPacienteDto) {
    return this.pacienteService.findAll(query);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.pacienteService.findById(id);
  }
}