import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const MAX_BOOKING_HOURS = 4;
const MS_PER_HOUR = 60 * 60 * 1000;

const spaceSummary = { select: { id: true, name: true, capacity: true } };
const userSummary = { select: { id: true, name: true, email: true } };

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (end <= start) {
      throw new BadRequestException('endTime must be after startTime');
    }
    if (start < new Date()) {
      throw new BadRequestException('startTime cannot be in the past');
    }
    if ((end.getTime() - start.getTime()) / MS_PER_HOUR > MAX_BOOKING_HOURS) {
      throw new BadRequestException(
        `A booking cannot be longer than ${MAX_BOOKING_HOURS} hours`,
      );
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) {
      throw new NotFoundException(`Space ${dto.spaceId} not found`);
    }

    // Conflict check: an existing confirmed booking in the same space that
    // starts before this one ends AND ends after this one starts overlaps it.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: 'CONFIRMED',
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });
    if (conflict) {
      throw new ConflictException(
        `${space.name} is already booked from ${conflict.startTime.toISOString()} to ${conflict.endTime.toISOString()}`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        startTime: start,
        endTime: end,
      },
      include: { space: spaceSummary },
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: spaceSummary },
      orderBy: { startTime: 'asc' },
    });
  }

  findAll(spaceId?: number) {
    return this.prisma.booking.findMany({
      where: spaceId ? { spaceId } : {},
      include: { space: spaceSummary, user: userSummary },
      orderBy: { startTime: 'asc' },
    });
  }
}