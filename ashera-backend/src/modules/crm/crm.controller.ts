import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CrmService } from './crm.service';

@ApiTags('CRM')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('crm')
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  @Get('contacts')
  @ApiOperation({ summary: 'Get all CRM contacts' })
  async getContacts(@CurrentUser('id') userId: string) {
    return this.crmService.getContacts(userId);
  }

  @Get('contacts/:id')
  @ApiOperation({ summary: 'Get CRM contact by ID' })
  async getContact(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.crmService.getContact(userId, id);
  }

  @Get('contacts/:id/history')
  @ApiOperation({ summary: 'Get contact history' })
  async getContactHistory(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    const contact = await this.crmService.getContact(userId, id);
    return { history: contact?.history || [] };
  }

  @Get('brief/:contactId')
  @ApiOperation({ summary: 'Get pre-meeting brief for a contact' })
  async getPreMeetingBrief(
    @CurrentUser('id') userId: string,
    @Param('contactId') contactId: string,
  ) {
    return this.crmService.getPreMeetingBrief(userId, contactId);
  }
}
