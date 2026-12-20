import { plainToInstance, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsString() @IsNotEmpty() DATABASE_URL: string;
  @Type(() => Number) @IsInt() PORT: number = 3000;
}

export function validateEnv(config: Record<string, unknown>) {
  const env = plainToInstance(EnvironmentVariables, config);
  const errors = validateSync(env);
  if (errors.length) throw new Error(errors.toString());
  return env;
}
