/**
 * Seed Data Script
 * Run this script to populate the database with initial master data
 * 
 * Usage: node src/scripts/seedData.js
 */

import {
    createOrganization,
    createProject,
    createCategory,
    createCurrency,
    createActivity
} from '../services/masterDataService.js';

// Admin user ID - replace with your actual admin user ID from Firebase Auth
const ADMIN_USER_ID = 'REPLACE_WITH_ADMIN_UID';

const seedOrganizations = async () => {
    console.log('🏢 Seeding Organizations...');

    const organizations = [
        {
            name: 'Silotech Solutions',
            code: 'SILO',
            contactPerson: 'John Doe',
            email: 'contact@silotech.com',
            phone: '+1-555-0100',
            address: '123 Tech Street, Silicon Valley, CA 94025',
            isActive: true
        },
        {
            name: 'Global Innovations Inc',
            code: 'GLOB',
            contactPerson: 'Jane Smith',
            email: 'info@globalinnovations.com',
            phone: '+1-555-0200',
            address: '456 Innovation Ave, New York, NY 10001',
            isActive: true
        },
        {
            name: 'TechStart Ventures',
            code: 'TECH',
            contactPerson: 'Mike Johnson',
            email: 'hello@techstart.com',
            phone: '+1-555-0300',
            address: '789 Startup Blvd, Austin, TX 78701',
            isActive: true
        }
    ];

    const createdOrgs = [];
    for (const org of organizations) {
        const result = await createOrganization(org, ADMIN_USER_ID);
        if (result.success) {
            console.log(`✅ Created organization: ${org.name}`);
            createdOrgs.push({ ...org, id: result.id });
        } else {
            console.error(`❌ Failed to create organization: ${org.name}`, result.error);
        }
    }

    return createdOrgs;
};

const seedProjects = async (organizations) => {
    console.log('\n📁 Seeding Projects...');

    const projects = [
        // Silotech Projects
        {
            name: 'Mobile App Development',
            code: 'SILO-MOB',
            organizationId: organizations[0]?.id,
            organizationName: organizations[0]?.name,
            description: 'Development of cross-platform mobile application',
            startDate: '2025-01-01',
            endDate: '2025-06-30',
            budget: 150000,
            isActive: true
        },
        {
            name: 'Cloud Migration',
            code: 'SILO-CLOUD',
            organizationId: organizations[0]?.id,
            organizationName: organizations[0]?.name,
            description: 'Migration of legacy systems to cloud infrastructure',
            startDate: '2025-02-01',
            endDate: '2025-08-31',
            budget: 200000,
            isActive: true
        },
        // Global Innovations Projects
        {
            name: 'AI Research Initiative',
            code: 'GLOB-AI',
            organizationId: organizations[1]?.id,
            organizationName: organizations[1]?.name,
            description: 'Research and development of AI-powered solutions',
            startDate: '2025-01-15',
            endDate: '2025-12-31',
            budget: 500000,
            isActive: true
        },
        {
            name: 'E-commerce Platform',
            code: 'GLOB-ECOM',
            organizationId: organizations[1]?.id,
            organizationName: organizations[1]?.name,
            description: 'Building next-generation e-commerce platform',
            startDate: '2025-03-01',
            endDate: '2025-09-30',
            budget: 300000,
            isActive: true
        },
        // TechStart Projects
        {
            name: 'Startup Incubator',
            code: 'TECH-INC',
            organizationId: organizations[2]?.id,
            organizationName: organizations[2]?.name,
            description: 'Incubator program for early-stage startups',
            startDate: '2025-01-01',
            endDate: '2025-12-31',
            budget: 100000,
            isActive: true
        }
    ];

    for (const project of projects) {
        if (!project.organizationId) continue;

        const result = await createProject(project, ADMIN_USER_ID);
        if (result.success) {
            console.log(`✅ Created project: ${project.name}`);
        } else {
            console.error(`❌ Failed to create project: ${project.name}`, result.error);
        }
    }
};

const seedCategories = async () => {
    console.log('\n📂 Seeding Categories...');

    const categories = [
        { name: 'Travel', code: 'TRV', description: 'Travel and transportation expenses', isActive: true },
        { name: 'Accommodation', code: 'ACC', description: 'Hotel and lodging expenses', isActive: true },
        { name: 'Meals', code: 'MEAL', description: 'Food and dining expenses', isActive: true },
        { name: 'Office Supplies', code: 'OFF', description: 'Office supplies and stationery', isActive: true },
        { name: 'Software', code: 'SOFT', description: 'Software licenses and subscriptions', isActive: true },
        { name: 'Hardware', code: 'HARD', description: 'Computer hardware and equipment', isActive: true },
        { name: 'Training', code: 'TRN', description: 'Training and professional development', isActive: true },
        { name: 'Marketing', code: 'MKT', description: 'Marketing and advertising expenses', isActive: true },
        { name: 'Utilities', code: 'UTIL', description: 'Utilities and internet services', isActive: true },
        { name: 'Entertainment', code: 'ENT', description: 'Client entertainment and events', isActive: true },
        { name: 'Consulting', code: 'CONS', description: 'Consulting and professional services', isActive: true },
        { name: 'Miscellaneous', code: 'MISC', description: 'Other miscellaneous expenses', isActive: true }
    ];

    for (const category of categories) {
        const result = await createCategory(category, ADMIN_USER_ID);
        if (result.success) {
            console.log(`✅ Created category: ${category.name}`);
        } else {
            console.error(`❌ Failed to create category: ${category.name}`, result.error);
        }
    }
};

const seedCurrencies = async () => {
    console.log('\n💱 Seeding Currencies...');

    const currencies = [
        { code: 'INR', name: 'Indian Rupee', symbol: '₹', isDefault: true, isActive: true },
        { code: 'USD', name: 'US Dollar', symbol: '$', isDefault: false, isActive: true },
        { code: 'EUR', name: 'Euro', symbol: '€', isDefault: false, isActive: true },
        { code: 'GBP', name: 'British Pound', symbol: '£', isDefault: false, isActive: true },
        { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', isDefault: false, isActive: true },
        { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', isDefault: false, isActive: true },
        { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', isDefault: false, isActive: true },
        { code: 'JPY', name: 'Japanese Yen', symbol: '¥', isDefault: false, isActive: true }
    ];

    for (const currency of currencies) {
        const result = await createCurrency(currency, ADMIN_USER_ID);
        if (result.success) {
            console.log(`✅ Created currency: ${currency.code} - ${currency.name}`);
        } else {
            console.error(`❌ Failed to create currency: ${currency.code}`, result.error);
        }
    }
};

const seedActivities = async () => {
    console.log('\n🎯 Seeding Activities...');

    const activities = [
        { name: 'Client Meeting', code: 'CLT-MTG', description: 'Meeting with clients', isActive: true },
        { name: 'Team Meeting', code: 'TM-MTG', description: 'Internal team meetings', isActive: true },
        { name: 'Business Travel', code: 'BIZ-TRV', description: 'Business travel activities', isActive: true },
        { name: 'Conference', code: 'CONF', description: 'Attending conferences and events', isActive: true },
        { name: 'Training Session', code: 'TRN-SES', description: 'Training and workshops', isActive: true },
        { name: 'Site Visit', code: 'SITE', description: 'Client site visits', isActive: true },
        { name: 'Vendor Meeting', code: 'VND-MTG', description: 'Meeting with vendors', isActive: true },
        { name: 'Project Work', code: 'PRJ-WRK', description: 'Project-related work', isActive: true },
        { name: 'Research', code: 'RSCH', description: 'Research and development', isActive: true },
        { name: 'Administrative', code: 'ADMIN', description: 'Administrative tasks', isActive: true }
    ];

    for (const activity of activities) {
        const result = await createActivity(activity, ADMIN_USER_ID);
        if (result.success) {
            console.log(`✅ Created activity: ${activity.name}`);
        } else {
            console.error(`❌ Failed to create activity: ${activity.name}`, result.error);
        }
    }
};

const runSeed = async () => {
    console.log('🌱 Starting database seeding...\n');
    console.log('⚠️  Make sure to replace ADMIN_USER_ID with your actual admin user ID!\n');

    if (ADMIN_USER_ID === 'REPLACE_WITH_ADMIN_UID') {
        console.error('❌ ERROR: Please update ADMIN_USER_ID in the script before running!');
        console.log('\n📝 Steps to get your admin user ID:');
        console.log('1. Log in to the app as admin');
        console.log('2. Open browser console');
        console.log('3. Run: firebase.auth().currentUser.uid');
        console.log('4. Copy the UID and replace ADMIN_USER_ID in this script\n');
        return;
    }

    try {
        // Seed in order (organizations first, then projects that depend on them)
        const organizations = await seedOrganizations();
        await seedProjects(organizations);
        await seedCategories();
        await seedCurrencies();
        await seedActivities();

        console.log('\n✅ Database seeding completed successfully!');
        console.log('\n📊 Summary:');
        console.log(`   - ${organizations.length} Organizations created`);
        console.log('   - 5 Projects created');
        console.log('   - 12 Categories created');
        console.log('   - 8 Currencies created');
        console.log('   - 10 Activities created');
        console.log('\n🎉 Your app is now ready to use!');

    } catch (error) {
        console.error('\n❌ Error during seeding:', error);
    }
};

// Run the seed script
runSeed();

export { runSeed };
