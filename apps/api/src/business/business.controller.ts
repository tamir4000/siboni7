import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateBusinessDto } from '@siboni7/contracts';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { ZodValidationPipe } from '../common/zod.pipe';
import { BusinessService } from './business.service';

@Controller('business')
export class BusinessController {
  constructor(private readonly businesses: BusinessService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() user: AuthedUser) {
    if (user.role !== 'OWNER') throw new ForbiddenException('owners only');
    return this.businesses.findOwnedBy(user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @CurrentUser() user: AuthedUser,
    @Body(new ZodValidationPipe(CreateBusinessDto)) dto: CreateBusinessDto,
  ) {
    if (user.role !== 'OWNER') throw new ForbiddenException('owners only');
    return this.businesses.create(user.sub, dto.name);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.businesses.findById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/join')
  joinPayload(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.businesses.getJoinPayload(id, user.sub);
  }
}
