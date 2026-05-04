import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  LoginDto,
  RefreshDto,
  RegisterBusinessDto,
  RegisterCustomerDto,
} from '@siboni7/contracts';
import { ZodValidationPipe } from '../common/zod.pipe';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register/customer')
  @HttpCode(HttpStatus.CREATED)
  registerCustomer(
    @Body(new ZodValidationPipe(RegisterCustomerDto)) dto: RegisterCustomerDto,
  ) {
    return this.auth.registerCustomer(dto);
  }

  @Post('register/business')
  @HttpCode(HttpStatus.CREATED)
  registerBusiness(
    @Body(new ZodValidationPipe(RegisterBusinessDto)) dto: RegisterBusinessDto,
  ) {
    return this.auth.registerBusiness(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body(new ZodValidationPipe(LoginDto)) dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body(new ZodValidationPipe(RefreshDto)) dto: RefreshDto) {
    return this.auth.refresh(dto);
  }

  @Post('sso/apple')
  @HttpCode(HttpStatus.NOT_IMPLEMENTED)
  ssoApple() {
    return { message: 'Apple SSO not implemented in MVP' };
  }

  @Post('sso/google')
  @HttpCode(HttpStatus.NOT_IMPLEMENTED)
  ssoGoogle() {
    return { message: 'Google SSO not implemented in MVP' };
  }
}
