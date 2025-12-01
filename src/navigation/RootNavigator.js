import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useAuth } from '../contexts/AuthContext';

// Main Screens
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import TrendsScreen from '../screens/TrendsScreen';
import AssistScreen from '../screens/AssistScreen';
import ExpensesScreen from '../screens/ExpensesScreen';
import TasksScreen from '../screens/TasksScreen';
import TicketsScreen from '../screens/TicketsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import AdminScreen from '../screens/AdminScreen';

// Master Data Forms
import OrganizationForm from '../screens/masters/OrganizationForm';
import ProjectForm from '../screens/masters/ProjectForm';
import CategoryForm from '../screens/masters/CategoryForm';
import CurrencyForm from '../screens/masters/CurrencyForm';
import UserManagementScreen from '../screens/masters/UserManagementScreen';
import ExpenseEntryForm from '../screens/ExpenseEntryForm';
import ExpenseApprovalScreen from '../screens/ExpenseApprovalScreen';
import AdvanceRequestForm from '../screens/AdvanceRequestForm';
import AdvancesScreen from '../screens/AdvancesScreen';
import TaskForm from '../screens/TaskForm';
import TicketForm from '../screens/TicketForm';
import SeedDataScreen from '../screens/SeedDataScreen';

// Components
import SplashScreen from '../screens/SplashScreen';

// Components
import DrawerContent from '../components/DrawerContent';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// Main App Drawer Navigator
const MainDrawer = () => {
    return (
        <Drawer.Navigator
            drawerContent={(props) => <DrawerContent {...props} />}
            screenOptions={{
                headerShown: false,
                drawerType: 'front',
            }}
            initialRouteName="Assist"
        >
            <Drawer.Screen name="Assist" component={AssistScreen} />
            <Drawer.Screen name="Trends" component={TrendsScreen} />
            <Drawer.Screen name="Expenses" component={ExpensesScreen} />
            <Drawer.Screen name="Tasks" component={TasksScreen} />
            <Drawer.Screen name="Tickets" component={TicketsScreen} />
            <Drawer.Screen name="Reports" component={ReportsScreen} />
            <Drawer.Screen name="Admin" component={AdminScreen} />
        </Drawer.Navigator>
    );
};

// Root Navigator with nested screens for Master Data
const RootNavigator = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <SplashScreen />;
    }

    return (
        <NavigationContainer key={user ? 'authenticated' : 'guest'}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!user ? (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="SignUp" component={SignUpScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Main" component={MainDrawer} />
                        {/* Master Data Forms */}
                        <Stack.Screen name="OrganizationForm" component={OrganizationForm} />
                        <Stack.Screen name="ProjectForm" component={ProjectForm} />
                        <Stack.Screen name="CategoryForm" component={CategoryForm} />
                        <Stack.Screen name="CurrencyForm" component={CurrencyForm} />
                        <Stack.Screen name="UserManagementScreen" component={UserManagementScreen} />
                        <Stack.Screen name="ExpenseEntryForm" component={ExpenseEntryForm} />
                        <Stack.Screen name="ExpenseApprovalScreen" component={ExpenseApprovalScreen} />
                        <Stack.Screen name="AdvanceRequestForm" component={AdvanceRequestForm} />
                        <Stack.Screen name="AdvancesScreen" component={AdvancesScreen} />
                        <Stack.Screen name="TaskForm" component={TaskForm} />
                        <Stack.Screen name="TicketForm" component={TicketForm} />
                        <Stack.Screen name="SeedDataScreen" component={SeedDataScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default RootNavigator;
