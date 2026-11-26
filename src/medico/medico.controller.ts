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
import { CreateMedicoDto } from './dto/create-medico.dto';
import { FilterMedicoDto } from './dto/filter-medico.dto';
import { MedicoService } from './medico.service';

@Controller('medicos')
export class MedicoController {
  constructor(private readonly medicoService: MedicoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateMedicoDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const medico = await this.medicoService.create(dto);
    res.setHeader('Location', `/medicos/${medico._id}`);
    return medico;
  }

  @Get()
  findAll(@Query() query: FilterMedicoDto) {
    return this.medicoService.findAll(query);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.medicoService.findById(id);
  }
}