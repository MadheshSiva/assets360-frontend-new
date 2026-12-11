/** Seed data for the Labor / Cost page of WO-2026-01874 (labor and other costs live in WorkOrderStore). */

export type WoStatus = 'In Progress' | 'Completed' | 'Closed';

export const WO_STATUSES: WoStatus[] = ['In Progress', 'Completed', 'Closed'];

export const COST_CATEGORIES = ['Service Cost', 'Equipment Rental', 'Consumables', 'Subcontractor', 'Permit / Fees', 'Other'];

export const LABOR_ROLES = ['HVAC Technician', 'Mechanical Technician', 'Electrical Technician', 'Assistant Technician', 'Supervisor'];

/** Technicians that can be picked in the Add Labor drawer (name → employee id, default role and rate) */
export const TECHNICIAN_DIRECTORY: { name: string; empId: string; role: string; rate: number }[] = [
  { name: 'Rohan Desai', empId: 'EMP-0145', role: 'HVAC Technician', rate: 150 },
  { name: 'Kabir Shah', empId: 'EMP-0188', role: 'Mechanical Technician', rate: 120 },
  { name: 'Aarav Mehta', empId: 'EMP-0210', role: 'Assistant Technician', rate: 80 },
  { name: 'Neha Kulkarni', empId: 'EMP-0231', role: 'Electrical Technician', rate: 130 },
  { name: 'Isha Verma', empId: 'EMP-0257', role: 'Supervisor', rate: 180 }
];

export const LABOR_DATE = '27 Nov 2026';

export interface WoEvent {
  label: string;
  by: string;
  time: string;
}

export const COST_HISTORY: WoEvent[] = [
  { label: 'Work order created from PM schedule (estimate INR 4,850.00)', by: 'System', time: '20 Nov 2026, 08:00' },
  { label: 'Assigned to HVAC Maintenance', by: 'Demo Admin', time: '20 Nov 2026, 08:15' },
  { label: 'Spare parts issued (INR 2,350.00)', by: 'Stores', time: '26 Nov 2026, 08:40' },
  { label: 'Labor entries recorded for 3 technicians', by: 'Rohan Desai', time: '27 Nov 2026, 13:10' },
  { label: 'Other costs added: transportation, crane, consumables', by: 'Demo Admin', time: '27 Nov 2026, 14:00' }
];

export interface WoAttachment {
  name: string;
  type: string;
  size: string;
  by: string;
  date: string;
}

export const COST_ATTACHMENTS: WoAttachment[] = [
  { name: 'Crane-rental-invoice-INV-7781.pdf', type: 'Invoice', size: '312 KB', by: 'Demo Admin', date: '27 Nov 2026' },
  { name: 'Timesheet-27Nov-HVAC.xlsx', type: 'Timesheet', size: '48 KB', by: 'Rohan Desai', date: '27 Nov 2026' },
  { name: 'Consumables-receipt.jpg', type: 'Receipt', size: '1.2 MB', by: 'Aarav Mehta', date: '27 Nov 2026' }
];
