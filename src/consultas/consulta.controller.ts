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
import { ConsultaService } from './consulta.service.ts';
import { CreateConsultaDto } from './dto/create-consulta.dto.js';
import { FilterConsultaDto } from './dto/filter-consulta.dto.js';

@Controller('consultas')
export class ConsultaController {
  constructor(private readonly consultaService: ConsultaService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateConsultaDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const consulta = await this.consultaService.create(dto);
    res.setHeader('Location', `/consultas/${consulta._id}`);
    return consulta;
  }

  @Get()
  findAll(@Query() query: FilterConsultaDto) {
    return this.consultaService.findAll(query);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.consultaService.findById(id);
  }
}