import { z } from 'zod';

export const ReportSeverity = z.enum(['LOW', 'MEDIUM', 'HIGH']);
export type ReportSeverity = z.infer<typeof ReportSeverity>;

export const FileCustomerReportDto = z.object({
  severity: ReportSeverity,
  reason: z.string().min(3).max(80),
  notes: z.string().max(500).optional(),
});
export type FileCustomerReportDto = z.infer<typeof FileCustomerReportDto>;

export interface CustomerReportView {
  id: string;
  businessId: string;
  businessName: string;
  customerId: string;
  customerName: string;
  reportedBy: string;
  severity: ReportSeverity;
  reason: string;
  notes: string | null;
  createdAt: string;
}
