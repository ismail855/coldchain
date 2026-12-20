import { IsNotEmpty, IsString } from 'class-validator';

export class DecidePlanDto {
  @IsString() @IsNotEmpty() dispatcher: string;
}
