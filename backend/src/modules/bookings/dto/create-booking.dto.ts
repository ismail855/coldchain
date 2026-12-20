import { IsEnum, IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { TempZone } from '../../../common/enums/temp-zone.enum';
export class CreateBookingDto {
  @IsString() @IsNotEmpty() customer: string;
  @IsEnum(TempZone) tempZone: TempZone;
  @IsInt() @Min(1) @Max(200) pallets: number;
  @IsString() @IsNotEmpty() origin: string;
  @IsString() @IsNotEmpty() destination: string;
}
