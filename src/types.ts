export type UserRole = 'client' | 'admin';

export type EstablishmentType = 'company' | 'establishment' | 'foreign_branch' | 'holding';

export interface Establishment {
  id: string;
  name: string;
  crNumber: string;
  unifiedNumber?: string; // الرقم الموحد 700
  type?: EstablishmentType;
  legalForm: string;
  city: string;
  district?: string;
  nationalAddress?: string;
  mainActivity?: string;
  subActivity?: string;
  isicActivities: string[];
  isicCode?: string;
  establishedYear?: string;
  registrationDate?: string;
  crExpiryDate?: string;
  branchesCount: number;
  employeesCount?: number;
  totalEmployees: number;
  saudiEmployees: number;
  foreignEmployees?: number;
  saudizationPercentage: number;
  complianceScore?: number; // 0-100
  riskScore?: number;
  contactPerson?: string;
  contactPhone: string;
  contactEmail?: string;
  logo?: string;
}

export interface Branch {
  id: string;
  establishmentId: string;
  name: string;
  branchCode?: string;
  city: string;
  district: string;
  street?: string;
  nationalAddress?: string;
  crNumber?: string;
  baladyLicenseNumber?: string;
  civilDefenseNumber?: string;
  areaSquareMeters?: number;
  employeesCount: number;
  status?: 'active' | 'under_licensing' | 'suspended';
  isMainBranch?: boolean;
  riskScore?: number;
  coordinates?: { lat: number; lng: number };
  municipality?: string; // e.g. بلدية العليا الفرعية
  inspectionZoneDensity?: 'high' | 'medium' | 'low'; // كثافة الحملات الرقابية بالحي
  lastInspectionDate?: string;
  activeCampaigns?: string[]; // حملات تفتيشية جارية في هذا النطاق
}

export type GeoRiskLayerType = 'all_risk' | 'inspection_radar' | 'fines_violations' | 'expiring_licenses';

export interface InspectionHotspot {
  id: string;
  name: string;
  city: string;
  district: string;
  authority: string;
  campaignTitle: string;
  intensity: 'critical' | 'high' | 'moderate';
  focusSector: string;
  activeUntil: string;
  coordinates: { lat: number; lng: number };
  branchesImpactedCount: number;
}

export type LicenseStatus = 'active' | 'near_expiry' | 'expired' | 'under_renewal' | 'suspended';

export interface License {
  id: string;
  establishmentId: string;
  branchId?: string;
  branchName?: string;
  name: string;
  authority: string; // e.g. وزارة التجارة، أمانة الرياض (بلدي)، الدفاع المدني (سلامة)، هيئة الزكاة، إلخ
  authorityLogo?: string;
  licenseNumber: string;
  issueDate: string;
  expiryDate: string;
  status: LicenseStatus;
  daysRemaining: number;
  costGov: number;
  costSabbaq: number;
  documentUrl?: string;
  isMandatory: boolean;
  alertTriggered?: boolean;
  notes?: string;
}

export type DocumentCategory = 
  | 'cr' 
  | 'articles_of_assoc' 
  | 'balady' 
  | 'salama' 
  | 'gosi' 
  | 'zatca' 
  | 'saudization' 
  | 'lease_contract' 
  | 'health_cert' 
  | 'chamber' 
  | 'commercial'
  | 'municipal'
  | 'safety'
  | 'labor'
  | 'tax'
  | 'contracts'
  | 'other';

export type ContractType = 
  | 'lease' 
  | 'safety_maintenance' 
  | 'pest_cleaning' 
  | 'waste_management' 
  | 'qiwa_subscription' 
  | 'muqeem_subscription' 
  | 'employment_contract' 
  | 'vendor_service' 
  | 'other';

export interface ContractParty {
  role: 'lessor_provider' | 'lessee_client';
  name: string;
  crOrId?: string;
  representativeName?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface ContractClause {
  id: string;
  title: string;
  content: string;
  isModified?: boolean;
}

export interface ContractComplianceCheck {
  id: string;
  title: string;
  status: 'passed' | 'warning' | 'info';
  note: string;
}

export interface ContractRenewalDraft {
  id: string;
  documentId: string;
  establishmentId: string;
  branchId?: string;
  branchName?: string;
  contractType: ContractType;
  contractTypeName: string;
  title: string;
  currentContractNumber: string;
  proposedContractNumber: string;
  currentStartDate: string;
  currentEndDate: string;
  proposedStartDate: string;
  proposedEndDate: string;
  durationMonths: number;
  currentAnnualAmountSAR: number;
  proposedAnnualAmountSAR: number;
  priceDifferencePercent: number; // e.g. 0% or +3%
  paymentTerms: string; // e.g. "دفعتين نصف سنوية عبر منصة إيجار"
  paymentFrequency: 'annual' | 'semi_annual' | 'quarterly' | 'monthly';
  lessorOrProvider: ContractParty;
  lesseeOrClient: ContractParty;
  locationDetails: {
    city: string;
    district: string;
    street?: string;
    unitNumber?: string;
    areaSquareMeters?: number;
    purpose?: string;
  };
  clauses: ContractClause[];
  complianceChecks: ContractComplianceCheck[];
  ejarSynced?: boolean;
  status: 'draft_ready' | 'reviewing' | 'approved' | 'sent_for_signature' | 'renewed';
  generatedAt: string;
  daysRemaining: number;
  autoRenewProposed: boolean;
  aiInsightsNotes: string[];
}

export interface DocumentAlertConfig {
  enabled: boolean;
  alertDaysBefore: number[]; // e.g. [60, 30, 15, 7, 1]
  channels: ('in_app' | 'sms' | 'whatsapp' | 'email')[];
  recipientPhone?: string;
  recipientEmail?: string;
  autoRenewReminder?: boolean;
  lastAlertSentAt?: string;
}

export interface SmartUploadResult {
  title: string;
  category: DocumentCategory;
  categoryLabel?: string;
  documentNumber: string;
  issuingAuthority: string;
  establishmentName?: string;
  crNumber?: string;
  issueDate: string;
  expiryDate: string;
  hijriExpiryDate?: string;
  daysRemaining: number;
  status: 'valid' | 'expiring_soon' | 'expired';
  activity?: string;
  city?: string;
  confidenceScore: number;
  complianceNotes: string[];
  recommendedActions: string[];
  alertConfig: DocumentAlertConfig;
  filePreviewUrl?: string;
  fileSize?: string;
}

export interface DocumentItem {
  id: string;
  establishmentId: string;
  branchId?: string;
  branchName?: string;
  title: string;
  category: DocumentCategory;
  documentNumber?: string;
  issueDate?: string;
  expiryDate: string;
  hijriExpiryDate?: string;
  daysRemaining?: number;
  status: 'valid' | 'expiring_soon' | 'expired' | 'missing';
  fileUrl?: string;
  fileSize?: string;
  uploadedAt?: string;
  aiExtracted?: boolean;
  authority?: string;
  isMandatory?: boolean;
  lastVerifiedAt?: string;
  alertConfig?: DocumentAlertConfig;
  isRecurring?: boolean;
  recurringInterval?: 'annual' | 'semi_annual' | 'quarterly' | 'monthly';
  autoRenewEnabled?: boolean;
  autoRenewNoticeDays?: number;
  renewalDraftProposal?: ContractRenewalDraft;
}

export type ViolationStatus = 'pending_review' | 'under_objection' | 'rectified' | 'paid' | 'escalated';
export type ViolationSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface ComplianceViolation {
  id: string;
  establishmentId: string;
  branchId?: string;
  branchName?: string;
  violationNumber: string;
  authority: string;
  reason: string;
  category: string;
  fineAmount: number;
  date: string;
  gracePeriodDays: number;
  daysLeftToCorrect: number;
  objectionDeadlineDays: number;
  daysLeftToObject: number;
  status: ViolationStatus;
  severity: ViolationSeverity;
  documents?: string[];
  objectionLetterDraft?: string;
}

export interface RiskFactor {
  id: string;
  factor: string;
  points: number;
  maxPoints: number;
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  actionText: string;
  actionType: 'renew_license' | 'upload_doc' | 'handle_violation' | 'periodic_obligation' | 'complete_profile';
  targetId?: string;
}

export interface RiskAssessment {
  overallScore: number; // 0-100
  level: 'low' | 'medium' | 'high' | 'critical';
  factors: RiskFactor[];
  recommendedActions: string[];
  potentialFinesEstimated: number;
  lastCalculatedAt: string;
}

export interface ServiceCatalogItem {
  id: string;
  code: string;
  name: string;
  category: 'commerce' | 'balady' | 'civil_defense' | 'labor_qiwa' | 'tax_zatca' | 'platforms' | 'specialized' | 'municipal';
  authority: string;
  type: 'issuance' | 'renewal' | 'amendment' | 'consulting' | 'objection';
  description: string;
  requiredDocuments: string[];
  govFeeEstimated: number;
  sabbaqFee: number;
  vatAmount: number;
  totalEstimated: number;
  recurringAnnualGov: number;
  estimatedDays: string;
  popularFor?: string[];
}

export interface OrderItem {
  id: string;
  serviceId: string;
  serviceName: string;
  authority: string;
  type?: 'issuance' | 'renewal' | 'amendment' | 'consulting' | 'objection';
  branchId?: string;
  branchName?: string;
  govFee: number;
  sabbaqFee: number;
  vat: number;
  total: number;
  requiredDocs?: string[];
  uploadedDocs?: string[];
  customNotes?: string;
  status?: string;
}

export type OrderStatus = 
  | 'new' 
  | 'awaiting_contact' 
  | 'awaiting_docs' 
  | 'awaiting_approval' 
  | 'awaiting_payment' 
  | 'in_progress' 
  | 'submitted_to_gov' 
  | 'awaiting_gov_reply' 
  | 'completed' 
  | 'cancelled';

export interface OrderNote {
  id: string;
  sender: 'client' | 'sabbaq' | 'system';
  senderName: string;
  message: string;
  timestamp: string;
  attachmentUrl?: string;
}

export interface MasterOrder {
  id: string;
  orderNumber: string; // e.g. SBQ-2026-8942
  establishmentId: string;
  establishmentName?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  govFeeTotal?: number;
  sabbaqFeeTotal: number;
  vatTotal?: number;
  totalAmount: number;
  totalGovFees?: number;
  totalSabbaqFees?: number;
  totalVat?: number;
  grandTotal?: number;
  notes?: string;
  assignedSpecialist?: string;
  specialistPhone?: string;
  paymentStatus?: 'unpaid' | 'partial' | 'paid';
  quoteApproved?: boolean;
  missingDocsCount?: number;
  notesHistory?: OrderNote[];
  completionCertificateUrl?: string;
  govTransactionNumbers?: string[];
}

export type ActionItemType = 
  | 'upload_doc' 
  | 'approve_quote' 
  | 'pay_invoice' 
  | 'renew_license' 
  | 'handle_violation' 
  | 'reply_specialist' 
  | 'periodic_obligation';

export interface ActionItemToday {
  id: string;
  establishmentId?: string;
  title: string;
  subtitle: string;
  priority: 'urgent' | 'high' | 'normal';
  type: ActionItemType;
  relatedEntityId?: string;
  relatedId?: string;
  actionLabel: string;
  actionUrl?: string;
  dueDate?: string;
  completed?: boolean;
}

export interface FinancialPenaltyRule {
  baseFine: number; // Base initial fine in SAR upon expiration/violation
  dailyFineRate: number; // Daily compounding rate in SAR for each day after grace period
  maxFineCap?: number; // Maximum statutory fine limit in SAR
  gracePeriodDays: number; // Grace period before daily fine applies
  perUnitMultiplier?: number; // Quantity/unit multiplier (e.g. per employee, per branch)
  applicableKeywords: string[]; // Keywords to match licenses accurately
  legalCitation: string; // Official Saudi legal regulation reference
  penaltyFormulaDescription: string; // Readable formula explanation in Arabic
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface ComplianceRule {
  id: string;
  title: string;
  description: string;
  activity?: string;
  activityCategory: string;
  entityType?: string;
  city?: string;
  authority: string;
  requirementName?: string;
  isMandatory?: boolean;
  validityMonths?: number;
  renewalLeadDays?: number;
  alertWindowDays?: number[];
  riskPoints: number;
  riskReason: string;
  preventiveAction?: string;
  sourceLaw?: string;
  penaltyRule?: FinancialPenaltyRule;
  lastReviewed?: string;
  approvedBy?: string;
  approvalStatus?: 'approved' | 'draft';
}

export interface LicensePenaltyEvaluation {
  licenseId: string;
  licenseName: string;
  licenseNumber: string;
  authority: string;
  branchName?: string;
  establishmentId: string;
  issueDate?: string;
  expiryDate: string;
  currentDate: string;
  isExpired: boolean;
  daysExpired: number;
  daysRemaining: number;
  matchedRuleId: string;
  matchedRuleTitle: string;
  baseFine: number;
  dailyFineAccumulated: number;
  daysBeyondGrace: number;
  totalEstimatedFine: number;
  projectedFineIfExpired: number;
  gracePeriodDays: number;
  legalCitation: string;
  penaltyFormulaDescription: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  actionRequired: string;
}

export interface LicensesFineReport {
  currentDate: string;
  totalLicensesChecked: number;
  expiredLicensesCount: number;
  nearExpiryLicensesCount: number;
  activeCompliantLicensesCount: number;
  totalCurrentEstimatedFines: number;
  totalProjectedFines: number;
  breakdownByAuthority: Record<string, { count: number; fines: number; projectedFines: number }>;
  evaluatedLicenses: LicensePenaltyEvaluation[];
  highestRiskLicense?: LicensePenaltyEvaluation;
  criticalActions: string[];
}

export type CustomerGoalType = 
  | 'calculate_cost' 
  | 'fees_planning'
  | 'sector_benchmark'
  | 'proactive_alerts'
  | 'team_permissions'
  | 'issue_service' 
  | 'renew_license' 
  | 'monitor_licenses' 
  | 'resolve_violation' 
  | 'build_compliance_file' 
  | 'ai_consultation';

export type AuthMode = 'login' | 'register' | 'nafath' | 'forgot_password' | 'otp_verify';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationalIdOrIqama?: string;
  crNumber?: string;
  establishmentName: string;
  role: UserRole;
  avatar?: string;
  isVerified: boolean;
  authProvider: 'password' | 'nafath' | 'demo';
  createdAt: string;
  subscriptionPlan?: 'basic' | 'pro' | 'enterprise';
}

// Enterprise Team & Permissions Management (إدارة صلاحيات المنشأة وفريق العمل)
export type EnterpriseRole = 
  | 'owner'                 // مالك المنشأة / المفوض الرئيسي
  | 'compliance_officer'    // مدير الامتثال والحوكمة
  | 'licenses_specialist'   // مسؤول التراخيص والبلديات
  | 'accounting_specialist' // أخصائي المحاسبة والرسوم الحكومية
  | 'branch_manager'        // مدير فرع
  | 'legal_advisor'         // مستشار قانوني
  | 'custom';               // صلاحيات مخصصة

export type PermissionKey =
  // تراخيص وبلديات
  | 'licenses.view'
  | 'licenses.renew'
  | 'licenses.edit'
  | 'licenses.export'
  // مستندات وعقود
  | 'documents.view'
  | 'documents.upload'
  | 'documents.delete'
  | 'documents.ejar_auto_renewal'
  // مالية ورسوم
  | 'fees.view'
  | 'fees.pay_bills'
  | 'fees.export_budget'
  // مخالفات واعتراضات
  | 'violations.view'
  | 'violations.object'
  | 'violations.pay'
  // مقارنات وتقارير
  | 'benchmarks.view'
  | 'benchmarks.export'
  // فروع
  | 'branches.view'
  | 'branches.manage'
  // إدارة الفريق والصلاحيات
  | 'team.view'
  | 'team.manage_members'
  | 'team.view_activity'
  // الذكاء الاصطناعي
  | 'ai.chat'
  | 'ai.expert_delegation';

export interface PermissionGroupDefinition {
  id: string;
  title: string;
  description: string;
  icon?: string;
  permissions: {
    key: PermissionKey;
    label: string;
    description: string;
  }[];
}

export interface TeamMember {
  id: string;
  establishmentId: string;
  name: string;
  email: string;
  phone: string;
  nationalIdOrIqama?: string;
  jobTitle: string;
  department: string;
  role: EnterpriseRole;
  roleTitle: string;
  assignedBranchIds: string[]; // ['all'] or specific branch IDs
  permissions: PermissionKey[];
  status: 'active' | 'pending_activation' | 'suspended' | 'invited';
  avatar?: string;
  joinedAt: string;
  lastActiveAt: string;
  twoFactorEnabled: boolean;
  nafathVerified: boolean;
  dailyActionsCount?: number;
  notes?: string;
}

export type UserActivityActionType = 
  | 'license_renew'
  | 'license_issue'
  | 'document_upload'
  | 'document_delete'
  | 'ejar_contract_renew'
  | 'fee_payment'
  | 'budget_export'
  | 'violation_objection'
  | 'violation_settle'
  | 'team_member_added'
  | 'team_member_updated'
  | 'team_member_status'
  | 'permission_changed'
  | 'login'
  | 'nafath_auth'
  | 'report_download'
  | 'ai_consultation';

export interface UserActivityLog {
  id: string;
  establishmentId: string;
  userId: string;
  userName: string;
  userRoleTitle: string;
  userAvatar?: string;
  actionType: UserActivityActionType;
  actionTitle: string;
  actionDetails: string;
  timestamp: string;
  ipAddress: string;
  device: string;
  location?: string;
  status: 'success' | 'warning' | 'failed' | 'info';
  relatedEntityId?: string;
  relatedEntityType?: 'license' | 'document' | 'violation' | 'team_member' | 'order' | 'system';
}

export type ProactiveAlertWindow = '60_days' | '30_days' | '7_days' | 'expired' | 'safe';

export interface ProactiveAlertItem {
  id: string;
  sourceType: 'license' | 'document';
  sourceId: string;
  establishmentId: string;
  branchId?: string;
  branchName?: string;
  title: string;
  authority: string;
  authorityLogo?: string;
  documentNumber: string;
  issueDate?: string;
  expiryDate: string;
  daysRemaining: number;
  alertWindow: ProactiveAlertWindow;
  urgencyLevel: 'critical' | 'high' | 'medium' | 'info';
  category?: string;
  costGovEstimated?: number;
  costSabbaqEstimated?: number;
  isMandatory: boolean;
  isRecurring?: boolean;
  renewalDraftProposal?: ContractRenewalDraft;
  recommendedAction: string;
  proactiveAdvice: string;
  alertStageLabel: string;
  countdownColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  notificationChannels: ('in_app' | 'whatsapp' | 'email' | 'sms')[];
  lastNotifiedAt?: string;
  dismissedInApp?: boolean;
}

export interface ProactiveAlertSummary {
  totalAnalyzed: number;
  totalAlerts: number;
  count60Days: number;
  count30Days: number;
  count7Days: number;
  countExpired: number;
  criticalUrgentCount: number;
  items: ProactiveAlertItem[];
}

export type NotificationType = 
  | 'violation' 
  | 'doc_expiry' 
  | 'license_expiry' 
  | 'regulatory_update' 
  | 'team_action' 
  | 'system';

export type NotificationPriority = 'urgent' | 'high' | 'normal' | 'info';

export interface InAppNotification {
  id: string;
  establishmentId: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  timestamp: string;
  createdAt: string;
  isRead: boolean;
  actionLabel?: string;
  targetTab?: string;
  targetEntityId?: string;
  targetEntityType?: 'violation' | 'license' | 'document' | 'branch' | 'team_member' | 'system';
  authorityBadge?: string;
  fineAmount?: number;
  daysRemaining?: number;
  metadata?: Record<string, any>;
}

