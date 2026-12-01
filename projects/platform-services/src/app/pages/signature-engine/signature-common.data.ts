import { CircleCheck, FileText, ListChecks, LucideIconData, RefreshCw, Settings, ShieldCheck, Stamp, Users } from 'lucide-angular';

/** Signature Engine seed data shared by the Digital Signature, Stamp and Approval pages */

export interface EngineTab {
  key: string;
  label: string;
  icon: LucideIconData;
  /** Sibling menu page; tabs without a route switch content in-page */
  route?: string;
}

export const SIGNATURE_TABS: EngineTab[] = [
  { key: 'digital-signature', label: 'Digital Signature', icon: FileText, route: '/platform-services/signature-engine/digital-signature' },
  { key: 'templates', label: 'Signature Templates', icon: ListChecks },
  { key: 'signers', label: 'Signer Management', icon: Users },
  { key: 'workflows', label: 'Signing Workflows', icon: RefreshCw },
  { key: 'approval', label: 'Approval', icon: CircleCheck, route: '/platform-services/signature-engine/approval' },
  { key: 'certs', label: 'Certificates & Providers', icon: ShieldCheck },
  { key: 'stamp', label: 'Stamp', icon: Stamp, route: '/platform-services/signature-engine/stamp' },
  { key: 'compliance', label: 'Compliance & Settings', icon: Settings }
];


export interface SignatureTemplate {
  name: string;
  docType: string;
  module: string;
  signers: number;
  fields: number;
  used: number;
  status: 'Active' | 'Draft';
}

export const SIGNATURE_TEMPLATES: SignatureTemplate[] = [
  { name: 'AMC Agreement (2 Party)', docType: 'Contract', module: 'Maintenance', signers: 2, fields: 6, used: 412, status: 'Active' },
  { name: 'Work Order Completion', docType: 'Work Order', module: 'Maintenance', signers: 2, fields: 4, used: 1268, status: 'Active' },
  { name: 'Asset Handover Form', docType: 'Form', module: 'Asset360 – Asset', signers: 3, fields: 8, used: 356, status: 'Active' },
  { name: 'Supplier Contract', docType: 'Contract', module: 'Procurement', signers: 2, fields: 7, used: 189, status: 'Active' },
  { name: 'Inspection Report Sign-off', docType: 'Report', module: 'Inspection', signers: 1, fields: 3, used: 642, status: 'Active' },
  { name: 'Permit to Work', docType: 'Permit', module: 'Maintenance', signers: 3, fields: 9, used: 228, status: 'Active' },
  { name: 'Employee Offer Letter', docType: 'Letter', module: 'People360 – People', signers: 2, fields: 5, used: 74, status: 'Draft' }
];

export interface Signer {
  name: string;
  email: string;
  organisation: string;
  role: string;
  verified: boolean;
  signatures: number;
}

export const SIGNERS: Signer[] = [
  { name: 'Ananth Raj', email: 'ananth@dcs.ae', organisation: 'DCS Facilities', role: 'Service Provider', verified: true, signatures: 248 },
  { name: 'Karima Krik', email: 'karima@client.ae', organisation: 'Client', role: 'Client', verified: true, signatures: 96 },
  { name: 'Mohammed Ali', email: 'mohammed.ali@purpleiq.ae', organisation: 'Purple IQ', role: 'Approver', verified: true, signatures: 512 },
  { name: 'Kamal Hassan', email: 'kamal@purpleiq.ae', organisation: 'Purple IQ', role: 'Reviewer', verified: true, signatures: 377 },
  { name: 'Rex Kumar', email: 'rex.kumar@purpleiq.ae', organisation: 'Purple IQ', role: 'Administrator', verified: true, signatures: 158 },
  { name: 'Sara Haddad', email: 'sara@gulfsupplies.ae', organisation: 'Gulf Supplies LLC', role: 'Supplier', verified: false, signatures: 12 }
];

export interface SigningWorkflow {
  name: string;
  mode: 'Sequential' | 'Parallel';
  steps: string[];
  documents: number;
  active: boolean;
}

export const SIGNING_WORKFLOWS: SigningWorkflow[] = [
  { name: 'Contract Approval & e-Sign', mode: 'Sequential', steps: ['Prepare', 'Service Provider Signs', 'Client Signs', 'Archive'], documents: 412, active: true },
  { name: 'Work Order Approval (L2)', mode: 'Sequential', steps: ['Submit', 'Review', 'Approve', 'Complete'], documents: 1248, active: true },
  { name: 'Asset Handover', mode: 'Parallel', steps: ['Issuer', 'Receiver', 'Witness'], documents: 356, active: true },
  { name: 'Supplier Onboarding', mode: 'Sequential', steps: ['Supplier Signs', 'Procurement Review', 'Finance Approval'], documents: 64, active: false }
];

export interface Provider {
  name: string;
  type: string;
  status: 'Connected' | 'Disconnected';
  signatures: number;
}

export const PROVIDERS: Provider[] = [
  { name: 'UAE PASS', type: 'Qualified e-Sign (QES)', status: 'Connected', signatures: 2140 },
  { name: 'Internal PKI CA', type: 'Advanced e-Sign (AES)', status: 'Connected', signatures: 962 },
  { name: 'DocuSign', type: 'Simple e-Sign (SES)', status: 'Disconnected', signatures: 326 }
];

export interface Certificate {
  subject: string;
  issuer: string;
  serial: string;
  validTo: string;
}

export const CERTIFICATES: Certificate[] = [
  { subject: 'CN=Purple IQ Signing, O=Purple IQ', issuer: 'UAE PASS Qualified CA', serial: '4F:2A:91:7C', validTo: '2027-08-14' },
  { subject: 'CN=Asset360 Timestamp, O=Purple IQ', issuer: 'RFC 3161 TSA', serial: '19:B3:0E:44', validTo: '2026-12-20' },
  { subject: 'CN=Mohammed Ali, O=Purple IQ', issuer: 'Internal PKI CA', serial: '7D:11:C2:9A', validTo: '2027-03-02' },
  { subject: 'CN=Legacy Signing, O=Purple IQ', issuer: 'Internal PKI CA', serial: '02:8E:5F:10', validTo: '2026-10-31' }
];

/** Today for certificate status (1 Dec 2026) */
export const TODAY = new Date(2026, 11, 1);
