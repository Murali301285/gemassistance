// Seed Data for First-Time Setup
// This data will be used to populate the system on initial load

export const SEED_ORGANIZATIONS = [
    {
        id: 'org_001',
        name: 'Acme Corporation',
        code: 'ACME',
        address: '123 Business St, Tech City',
        phone: '+1-555-0100',
        email: 'contact@acme.com',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'org_002',
        name: 'TechStart Inc',
        code: 'TECH',
        address: '456 Innovation Ave, Silicon Valley',
        phone: '+1-555-0200',
        email: 'hello@techstart.com',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
];

export const SEED_PROJECTS = [
    {
        id: 'proj_001',
        name: 'Website Redesign',
        code: 'WEB-REDESIGN',
        description: 'Complete overhaul of company website',
        organizationId: 'org_001',
        startDate: '2025-01-01',
        endDate: '2025-06-30',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'proj_002',
        name: 'Mobile App Development',
        code: 'MOBILE-APP',
        description: 'iOS and Android app development',
        organizationId: 'org_001',
        startDate: '2025-02-01',
        endDate: '2025-08-31',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'proj_003',
        name: 'Cloud Migration',
        code: 'CLOUD-MIG',
        description: 'Migrate infrastructure to AWS',
        organizationId: 'org_002',
        startDate: '2025-03-01',
        endDate: '2025-12-31',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
];

export const SEED_TICKET_TYPES = [
    {
        id: 'tt_001',
        name: 'Bug Report',
        code: 'BUG',
        description: 'Report a software bug or defect',
        priority: 'High',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'tt_002',
        name: 'Feature Request',
        code: 'FEATURE',
        description: 'Request a new feature or enhancement',
        priority: 'Medium',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'tt_003',
        name: 'Technical Support',
        code: 'SUPPORT',
        description: 'Request technical assistance',
        priority: 'High',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'tt_004',
        name: 'Access Request',
        code: 'ACCESS',
        description: 'Request access to systems or resources',
        priority: 'Medium',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
];

export const SEED_ACTIVITIES = [
    {
        id: 'act_001',
        name: 'Development',
        code: 'DEV',
        description: 'Software development activities',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'act_002',
        name: 'Testing',
        code: 'TEST',
        description: 'Quality assurance and testing',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'act_003',
        name: 'Documentation',
        code: 'DOC',
        description: 'Technical documentation',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'act_004',
        name: 'Meeting',
        code: 'MEETING',
        description: 'Team meetings and discussions',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'act_005',
        name: 'Code Review',
        code: 'REVIEW',
        description: 'Code review and quality checks',
        isActive: true,
        createdAt: new Date().toISOString(),
    },
];

export const SEED_EXPENSE_CATEGORIES = [
    'Travel',
    'Food & Beverages',
    'Office Supplies',
    'Software & Licenses',
    'Hardware & Equipment',
    'Training & Education',
    'Client Entertainment',
    'Marketing & Advertising',
    'Utilities',
    'Miscellaneous',
];

export const TASK_STATUSES = [
    { id: 'pending', label: 'Pending', color: '#FFC107' },
    { id: 'in_progress', label: 'In Progress', color: '#2196F3' },
    { id: 'completed', label: 'Completed', color: '#4CAF50' },
    { id: 'cancelled', label: 'Cancelled', color: '#F44336' },
];

export const TICKET_STATUSES = [
    { id: 'open', label: 'Open', color: '#2196F3' },
    { id: 'in_progress', label: 'In Progress', color: '#FF9800' },
    { id: 'resolved', label: 'Resolved', color: '#4CAF50' },
    { id: 'closed', label: 'Closed', color: '#9E9E9E' },
    { id: 'reopened', label: 'Reopened', color: '#F44336' },
];

// Default Admin User (for prototype - will be replaced with real auth)
export const DEFAULT_ADMIN = {
    id: 'user_admin',
    email: 'admin@gemassistant.com',
    password: 'admin123', // In production, this will be hashed
    name: 'System Administrator',
    role: 'admin',
    organizationId: 'org_001',
    phone: '+1-555-0001',
    isActive: true,
    createdAt: new Date().toISOString(),
};

// Default Standard User (for prototype)
export const DEFAULT_USER = {
    id: 'user_001',
    email: 'user@gemassistant.com',
    password: 'user123',
    name: 'John Doe',
    role: 'user',
    organizationId: 'org_001',
    phone: '+1-555-0002',
    isActive: true,
    createdAt: new Date().toISOString(),
};

export default {
    SEED_ORGANIZATIONS,
    SEED_PROJECTS,
    SEED_TICKET_TYPES,
    SEED_ACTIVITIES,
    SEED_EXPENSE_CATEGORIES,
    TASK_STATUSES,
    TICKET_STATUSES,
    DEFAULT_ADMIN,
    DEFAULT_USER,
};
