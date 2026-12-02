import { IsDateString, IsIn, IsOptional } from 'class-validator';

export const BORROW_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'BORROWED',
  'RETURNED',
] as const;

export type BorrowStatusValue = (typeof BORROW_STATUSES)[number];

export class UpdateBorrowRequestDto {
  @IsIn(BORROW_STATUSES)
  status!: BorrowStatusValue;

  // Only allowed when status is BORROWED. Defaults to 14 days from now.
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  // Only allowed when status is RETURNED. Defaults to now.
  @IsOptional()
  @IsDateString()
  returnedAt?: string;
}