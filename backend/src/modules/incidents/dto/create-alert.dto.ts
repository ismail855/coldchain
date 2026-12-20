import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class CreateAlertDto {
  @IsString() @IsNotEmpty() eventId: string;
  @IsString() @IsNotEmpty() truckCode: string;
  @IsIn(['COOLING_FAILURE', 'BREAKDOWN', 'DELAY']) type: string;
}
