// Pattern Matching Engine for Assist
// Rule-based natural language processing for command recognition

export const INTENTS = {
    // Expense Intents
    ADD_EXPENSE: 'add_expense',
    VIEW_EXPENSES: 'view_expenses',
    DELETE_EXPENSE: 'delete_expense',

    // Task Intents
    ADD_TASK: 'add_task',
    VIEW_TASKS: 'view_tasks',
    UPDATE_TASK: 'update_task',
    DELETE_TASK: 'delete_task',

    // Ticket Intents
    CREATE_TICKET: 'create_ticket',
    VIEW_TICKETS: 'view_tickets',
    UPDATE_TICKET: 'update_ticket',

    // Navigation Intents
    GO_TO_TRENDS: 'go_to_trends',
    GO_TO_EXPENSES: 'go_to_expenses',
    GO_TO_TASKS: 'go_to_tasks',
    GO_TO_TICKETS: 'go_to_tickets',
    GO_TO_ADMIN: 'go_to_admin',

    // Help & Menu
    SHOW_MENU: 'show_menu',
    SHOW_HELP: 'show_help',

    // Unknown
    UNKNOWN: 'unknown',
};

// Pattern definitions with keywords and variations
const PATTERNS = [
    // Expense patterns
    {
        intent: INTENTS.ADD_EXPENSE,
        patterns: [
            /add.*expense/i,
            /create.*expense/i,
            /log.*expense/i,
            /record.*expense/i,
            /new.*expense/i,
            /spent.*(?:rs|rupees|dollars|\$|₹)/i,
            /paid.*(?:rs|rupees|dollars|\$|₹)/i,
        ],
        requiredParams: ['amount'],
        optionalParams: ['category', 'date', 'remarks'],
        response: "I'll help you add an expense. Please provide the details.",
    },
    {
        intent: INTENTS.VIEW_EXPENSES,
        patterns: [
            /show.*expenses?/i,
            /view.*expenses?/i,
            /list.*expenses?/i,
            /my.*expenses?/i,
            /expense.*report/i,
        ],
        response: "Opening your expense records...",
    },

    // Task patterns
    {
        intent: INTENTS.ADD_TASK,
        patterns: [
            /add.*task/i,
            /create.*task/i,
            /new.*task/i,
            /log.*task/i,
            /record.*task/i,
            /worked.*on/i,
        ],
        requiredParams: ['taskName', 'project'],
        optionalParams: ['date', 'startTime', 'endTime', 'description'],
        response: "Let me help you log a task. What did you work on?",
    },
    {
        intent: INTENTS.VIEW_TASKS,
        patterns: [
            /show.*tasks?/i,
            /view.*tasks?/i,
            /list.*tasks?/i,
            /my.*tasks?/i,
            /task.*list/i,
        ],
        response: "Opening your task list...",
    },

    // Ticket patterns
    {
        intent: INTENTS.CREATE_TICKET,
        patterns: [
            /create.*ticket/i,
            /raise.*ticket/i,
            /new.*ticket/i,
            /report.*(?:issue|bug|problem)/i,
            /need.*(?:help|support)/i,
        ],
        requiredParams: ['ticketType', 'description'],
        response: "I'll help you create a support ticket. What's the issue?",
    },
    {
        intent: INTENTS.VIEW_TICKETS,
        patterns: [
            /show.*tickets?/i,
            /view.*tickets?/i,
            /list.*tickets?/i,
            /my.*tickets?/i,
            /ticket.*status/i,
        ],
        response: "Opening your support tickets...",
    },

    // Navigation patterns
    {
        intent: INTENTS.GO_TO_TRENDS,
        patterns: [
            /(?:go to|open|show).*trends/i,
            /(?:go to|open|show).*dashboard/i,
            /home.*page/i,
            /main.*screen/i,
        ],
        response: "Taking you to the trends dashboard...",
    },
    {
        intent: INTENTS.GO_TO_EXPENSES,
        patterns: [
            /(?:go to|open|show).*expense/i,
            /expense.*(?:page|screen|module)/i,
        ],
        response: "Opening Expense Management...",
    },
    {
        intent: INTENTS.GO_TO_TASKS,
        patterns: [
            /(?:go to|open|show).*task/i,
            /task.*(?:page|screen|module)/i,
        ],
        response: "Opening Task Management...",
    },
    {
        intent: INTENTS.GO_TO_TICKETS,
        patterns: [
            /(?:go to|open|show).*ticket/i,
            /ticket.*(?:page|screen|module)/i,
            /support.*(?:page|screen)/i,
        ],
        response: "Opening Ticket Management...",
    },

    // Help & Menu
    {
        intent: INTENTS.SHOW_MENU,
        patterns: [
            /^menu$/i,
            /show.*menu/i,
            /main.*menu/i,
            /what.*can.*you.*do/i,
            /help.*me/i,
        ],
        response: "Here's what I can help you with:",
    },
    {
        intent: INTENTS.SHOW_HELP,
        patterns: [
            /^help$/i,
            /how.*to/i,
            /instructions/i,
            /commands/i,
        ],
        response: "I can help you with expenses, tasks, tickets, and navigation. Type 'menu' to see all options.",
    },
];

/**
 * Analyze user input and detect intent
 * @param {string} text - User input text
 * @returns {object} - Detected intent and confidence score
 */
export const detectIntent = (text) => {
    if (!text || !text.trim()) {
        return {
            intent: INTENTS.UNKNOWN,
            confidence: 0,
            response: "I didn't catch that. Could you please rephrase?",
        };
    }

    const normalizedText = text.trim().toLowerCase();

    // Try to match patterns
    for (const pattern of PATTERNS) {
        for (const regex of pattern.patterns) {
            if (regex.test(normalizedText)) {
                return {
                    intent: pattern.intent,
                    confidence: 0.9,
                    response: pattern.response,
                    requiredParams: pattern.requiredParams || [],
                    optionalParams: pattern.optionalParams || [],
                    matchedPattern: regex.source,
                };
            }
        }
    }

    // No match found
    return {
        intent: INTENTS.UNKNOWN,
        confidence: 0,
        response: "I'm not sure what you mean. Try typing 'menu' to see what I can do, or ask for 'help'.",
    };
};

/**
 * Extract parameters from user input
 * @param {string} text - User input text
 * @param {string} intent - Detected intent
 * @returns {object} - Extracted parameters
 */
export const extractParameters = (text, intent) => {
    const params = {};

    // Extract amount (for expenses)
    const amountMatch = text.match(/(?:rs|rupees|₹|dollars?|\$)\s*(\d+(?:,\d{3})*(?:\.\d{2})?)|(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:rs|rupees|₹|dollars?|\$)?/i);
    if (amountMatch) {
        params.amount = parseFloat((amountMatch[1] || amountMatch[2]).replace(/,/g, ''));
    }

    // Extract date
    const dateMatch = text.match(/(?:on|for|date)\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})|today|yesterday|tomorrow/i);
    if (dateMatch) {
        if (dateMatch[0].toLowerCase() === 'today') {
            params.date = new Date().toISOString().split('T')[0];
        } else if (dateMatch[0].toLowerCase() === 'yesterday') {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            params.date = yesterday.toISOString().split('T')[0];
        } else if (dateMatch[0].toLowerCase() === 'tomorrow') {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            params.date = tomorrow.toISOString().split('T')[0];
        } else {
            params.date = dateMatch[1];
        }
    }

    // Extract category (basic keyword matching)
    const categories = ['travel', 'food', 'office', 'software', 'hardware', 'training', 'entertainment', 'marketing', 'utilities'];
    for (const category of categories) {
        if (text.toLowerCase().includes(category)) {
            params.category = category.charAt(0).toUpperCase() + category.slice(1);
            break;
        }
    }

    return params;
};

/**
 * Generate contextual follow-up questions
 * @param {string} intent - Detected intent
 * @param {object} params - Already extracted parameters
 * @param {array} required - Required parameters
 * @returns {string} - Follow-up question
 */
export const generateFollowUpQuestion = (intent, params, required) => {
    const missing = required.filter(param => !params[param]);

    if (missing.length === 0) {
        return null; // All required params present
    }

    const questionMap = {
        amount: "What was the amount?",
        category: "What category is this expense for?",
        date: "What date was this for?",
        taskName: "What task did you work on?",
        project: "Which project is this for?",
        startTime: "What time did you start?",
        endTime: "What time did you finish?",
        ticketType: "What type of ticket is this?",
        description: "Please provide a description.",
    };

    return questionMap[missing[0]] || "Could you provide more details?";
};

/**
 * Generate interactive menu HTML/Text
 * @returns {string} - Formatted menu
 */
export const generateMenu = () => {
    return `
📊 **Quick Actions**

**Expenses:**
• "Add expense of ₹500 for travel"
• "Show my expenses"

**Tasks:**
• "Add a task for Website Redesign project"
• "Show my tasks"

**Tickets:**
• "Create a bug report ticket"
• "Show my tickets"

**Navigation:**
• "Go to trends"
• "Open expenses"

Type 'help' for more information or just tell me what you need!
  `.trim();
};

export default {
    INTENTS,
    detectIntent,
    extractParameters,
    generateFollowUpQuestion,
    generateMenu,
};
