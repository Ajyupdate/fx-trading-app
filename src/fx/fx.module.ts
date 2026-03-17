import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FxService } from './fx.service';
import { FxController } from './fx.controller';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [ConfigModule, RedisModule],
  providers: [FxService],
  controllers: [FxController],
  exports: [FxService],
})
export class FxModule {}
