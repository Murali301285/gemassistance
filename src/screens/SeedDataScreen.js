import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingOverlay from '../components/LoadingOverlay';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import {
    createOrganization,
    createProject,
    createCategory,
    createCurrency,
    createActivity
} from '../services/masterDataService';

const SeedDataScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState('');
    const [results, setResults] = useState([]);

    const addResult = (message, success = true) => {
        setResults(prev => [...prev, { message, success, timestamp: new Date().toISOString() }]);
    };

    const seedOrganizations = async () => {
        setProgress('Creating Organizations...');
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
            const result = await createOrganization(org, user.uid);
            if (result.success) {
                addResult(`✅ Created organization: ${org.name}`);
                createdOrgs.push({ ...org, id: result.id });
            } else {
                addResult(`❌ Failed: ${org.name} - ${result.error}`, false);
            }
        }
        return createdOrgs;
    };

    const seedProjects = async (organizations) => {
        setProgress('Creating Projects...');
        const projects = [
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
            const result = await createProject(project, user.uid);
            if (result.success) {
                addResult(`✅ Created project: ${project.name}`);
            } else {
                addResult(`❌ Failed: ${project.name} - ${result.error}`, false);
            }
        }
    };

    const seedCategories = async () => {
        setProgress('Creating Categories...');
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
            const result = await createCategory(category, user.uid);
            if (result.success) {
                addResult(`✅ Created category: ${category.name}`);
            } else {
                addResult(`❌ Failed: ${category.name} - ${result.error}`, false);
            }
        }
    };

    const seedCurrencies = async () => {
        setProgress('Creating Currencies...');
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
            const result = await createCurrency(currency, user.uid);
            if (result.success) {
                addResult(`✅ Created currency: ${currency.code} - ${currency.name}`);
            } else {
                addResult(`❌ Failed: ${currency.code} - ${result.error}`, false);
            }
        }
    };

    const seedActivities = async () => {
        setProgress('Creating Activities...');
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
            const result = await createActivity(activity, user.uid);
            if (result.success) {
                addResult(`✅ Created activity: ${activity.name}`);
            } else {
                addResult(`❌ Failed: ${activity.name} - ${result.error}`, false);
            }
        }
    };

    const handleSeedData = async () => {
        Alert.alert(
            'Seed Database',
            'This will create sample master data. Continue?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Proceed',
                    onPress: async () => {
                        setLoading(true);
                        setResults([]);

                        try {
                            addResult('🌱 Starting database seeding...');

                            const organizations = await seedOrganizations();
                            await seedProjects(organizations);
                            await seedCategories();
                            await seedCurrencies();
                            await seedActivities();

                            setProgress('');
                            addResult('✅ Database seeding completed successfully!');

                            Alert.alert('Success', 'Sample data has been created successfully!');
                        } catch (error) {
                            addResult(`❌ Error: ${error.message}`, false);
                            Alert.alert('Error', 'Failed to seed database: ' + error.message);
                        }

                        setLoading(false);
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <Header
                title="Seed Data"
                showBack={true}
                onBackPress={() => navigation.goBack()}
            />

            <ScrollView contentContainerStyle={styles.content}>
                <Card style={styles.infoCard}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="information-circle" size={48} color={COLORS.primary} />
                    </View>
                    <Text style={styles.infoTitle}>Database Seeding</Text>
                    <Text style={styles.infoText}>
                        This will populate your database with sample master data including:
                    </Text>
                    <View style={styles.listContainer}>
                        <Text style={styles.listItem}>• 3 Organizations</Text>
                        <Text style={styles.listItem}>• 5 Projects</Text>
                        <Text style={styles.listItem}>• 12 Expense Categories</Text>
                        <Text style={styles.listItem}>• 8 Currencies</Text>
                        <Text style={styles.listItem}>• 10 Activities</Text>
                    </View>
                </Card>

                <Button
                    title="Seed Database"
                    onPress={handleSeedData}
                    disabled={loading}
                    variant="primary"
                    icon="cloud-upload"
                    style={styles.seedButton}
                />

                {progress && (
                    <Card style={styles.progressCard}>
                        <ActivityIndicator size="small" color={COLORS.primary} />
                        <Text style={styles.progressText}>{progress}</Text>
                    </Card>
                )}

                {results.length > 0 && (
                    <Card style={styles.resultsCard}>
                        <Text style={styles.resultsTitle}>Results:</Text>
                        <ScrollView style={styles.resultsList}>
                            {results.map((result, index) => (
                                <View key={index} style={styles.resultItem}>
                                    <Text style={[
                                        styles.resultText,
                                        { color: result.success ? COLORS.success : COLORS.error }
                                    ]}>
                                        {result.message}
                                    </Text>
                                </View>
                            ))}
                        </ScrollView>
                    </Card>
                )}
            </ScrollView>

            <LoadingOverlay visible={loading} message={progress || "Seeding database..."} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SPACING.md,
    },
    infoCard: {
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: SIZES.radiusFull,
        backgroundColor: COLORS.orangeOverlay,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    infoTitle: {
        fontSize: FONTS.h4,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.sm,
    },
    infoText: {
        fontSize: FONTS.body,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: SPACING.md,
    },
    listContainer: {
        alignSelf: 'stretch',
        paddingHorizontal: SPACING.lg,
    },
    listItem: {
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
        marginVertical: SPACING.xs,
    },
    seedButton: {
        marginBottom: SPACING.lg,
    },
    progressCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        marginBottom: SPACING.lg,
    },
    progressText: {
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
        fontWeight: FONTS.weightMedium,
    },
    resultsCard: {
        marginBottom: SPACING.lg,
    },
    resultsTitle: {
        fontSize: FONTS.h5,
        fontWeight: FONTS.weightBold,
        color: COLORS.textPrimary,
        marginBottom: SPACING.md,
    },
    resultsList: {
        maxHeight: 400,
    },
    resultItem: {
        paddingVertical: SPACING.xs,
    },
    resultText: {
        fontSize: FONTS.bodySmall,
        fontFamily: 'monospace',
    },
});

export default SeedDataScreen;
