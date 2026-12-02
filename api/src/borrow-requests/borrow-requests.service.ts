import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calculateFine } from './fine-calculator';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import type { BorrowStatusValue } from './dto/update-borrow-request.dto';

const FINE_RATE_PER_DAY = 0.5;
const LOAN_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// A person can only have one open request per book.
const OPEN_STATUSES: BorrowStatusValue[] = ['PENDING', 'APPROVED', 'BORROWED'];

// Which status can follow which.
const TRANSITIONS: Record<BorrowStatusValue, BorrowStatusValue[]> = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['BORROWED', 'REJECTED'],
  BORROWED: ['RETURNED'],
  REJECTED: [],
  RETURNED: [],
};

const bookSummary = { select: { id: true, title: true, author: true } };
const userSummary = { select: { id: true, name: true, email: true } };

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const bookIds = [...new Set(dto.bookIds)];

    const books = await this.prisma.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true },
    });
    if (books.length !== bookIds.length) {
      const found = new Set(books.map((book) => book.id));
      const missing = bookIds.filter((id) => !found.has(id));
      throw new NotFoundException(`Book(s) not found: ${missing.join(', ')}`);
    }

    const open = await this.prisma.borrowRequest.findMany({
      where: { userId, bookId: { in: bookIds }, status: { in: OPEN_STATUSES } },
      include: { book: { select: { title: true } } },
    });
    if (open.length > 0) {
      const titles = open.map((request) => request.book.title).join(', ');
      throw new ConflictException(
        `You already have an open request for: ${titles}`,
      );
    }

    // One query, all-or-nothing.
    return this.prisma.borrowRequest.createManyAndReturn({
      data: bookIds.map((bookId) => ({ userId, bookId })),
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: bookSummary },
      orderBy: { requestedAt: 'desc' },
    });
  }

  findAll(status?: BorrowStatusValue) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : {},
      include: { book: bookSummary, user: userSummary },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }

    const allowed = TRANSITIONS[request.status];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change a ${request.status} request to ${dto.status}`,
      );
    }
    if (dto.dueDate && dto.status !== 'BORROWED') {
      throw new BadRequestException(
        'dueDate can only be set when marking a request BORROWED',
      );
    }
    if (dto.returnedAt && dto.status !== 'RETURNED') {
      throw new BadRequestException(
        'returnedAt can only be set when marking a request RETURNED',
      );
    }

    const now = new Date();
    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

    if (dto.status === 'APPROVED') {
      const book = await this.prisma.book.findUnique({
        where: { id: request.bookId },
      });
      const inUse = await this.prisma.borrowRequest.count({
        where: {
          bookId: request.bookId,
          status: { in: ['APPROVED', 'BORROWED'] },
        },
      });
      if (!book || inUse >= book.totalCopies) {
        throw new ConflictException('No copies of this book are free to approve');
      }
    }

    if (dto.status === 'BORROWED') {
      data.borrowedAt = now;
      data.dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : new Date(now.getTime() + LOAN_DAYS * MS_PER_DAY);
    }

    if (dto.status === 'RETURNED') {
      const returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : now;
      if (request.borrowedAt && returnedAt < request.borrowedAt) {
        throw new BadRequestException(
          'returnedAt cannot be before the borrow date',
        );
      }
      data.returnedAt = returnedAt;
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: { book: bookSummary, user: userSummary },
    });
  }
}