import { z } from 'zod';

export const RegisterCustomerDto = z.object({
  email: z.string().email(),
  phone: z.string().min(7).max(20).optional(),
  password: z.string().min(8).max(72),
  displayName: z.string().min(2).max(60),
});
export type RegisterCustomerDto = z.infer<typeof RegisterCustomerDto>;

export const RegisterBusinessDto = z.object({
  ownerEmail: z.string().email(),
  ownerPhone: z.string().min(7).max(20).optional(),
  ownerPassword: z.string().min(8).max(72),
  ownerDisplayName: z.string().min(2).max(60),
  businessName: z.string().min(2).max(80),
});
export type RegisterBusinessDto = z.infer<typeof RegisterBusinessDto>;

export const LoginDto = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
});
export type LoginDto = z.infer<typeof LoginDto>;

export const RefreshDto = z.object({
  refreshToken: z.string().min(20),
});
export type RefreshDto = z.infer<typeof RefreshDto>;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: {
    id: string;
    email: string;
    displayName: string;
    role: 'CUSTOMER' | 'OWNER';
  };
  business?: {
    id: string;
    name: string;
  };
}
