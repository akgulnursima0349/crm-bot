import { Module, forwardRef } from '@nestjs/common';
import { CrmService } from './crm.service';
import { CrmController } from './crm.controller';
import { ToolsModule } from '../tools/tools.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [ToolsModule, forwardRef(() => AiModule)],
  controllers: [CrmController],
  providers: [CrmService],
  exports: [CrmService],
})
export class CrmModule {}
