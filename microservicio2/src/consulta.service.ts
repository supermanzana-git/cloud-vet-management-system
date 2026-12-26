import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Consulta } from './entities/consulta.entity';
import { Tratamiento } from './entities/tratamiento.entity';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import axios from 'axios';

@Injectable()
export class ConsultaService {
  constructor(
    @InjectRepository(Consulta)
    private consultaRepo: Repository<Consulta>,

    @InjectRepository(Tratamiento)
    private tratamientoRepo: Repository<Tratamiento>,
  ) {}

  async findAll() {
    return this.consultaRepo.find({ relations: ['tratamientos'] });
  }

  async findOne(id: number) {
    return this.consultaRepo.findOne({ where: { id }, relations: ['tratamientos'] });
  }

  async create(dto: CreateConsultaDto) {
     const ms1Url = process.env.MS1_URL;

    if (!ms1Url) {
      throw new HttpException(
        'Patient service URL is not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      await axios.get(
        `${ms1Url.replace(/\/+$/, '')}/mascotas/${dto.mascotaId}/`,
        { timeout: 5000 },
      );
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new HttpException(
          'Mascota no encontrada',
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException(
        'Patient service unavailable',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // Relacion con tratamientos
    const tratamientos = await this.tratamientoRepo.findByIds(dto.tratamientoIds);

    const consulta = this.consultaRepo.create({
      fecha: new Date(dto.fecha), //  esto corrige el problema
      motivo: dto.motivo,
      mascotaId: dto.mascotaId,
      tratamientos,
    });

    return this.consultaRepo.save(consulta);
  }

  async update(id: number, dto: CreateConsultaDto) {
    const consulta = await this.consultaRepo.findOneBy({ id });
    if (!consulta) return null;

    consulta.fecha = new Date(dto.fecha);
    consulta.motivo = dto.motivo;
    consulta.mascotaId = dto.mascotaId;
    consulta.tratamientos = await this.tratamientoRepo.findByIds(dto.tratamientoIds);

    return this.consultaRepo.save(consulta);
  }

  async remove(id: number) {
    await this.consultaRepo.delete(id);
    return { deleted: true };
  }
}
