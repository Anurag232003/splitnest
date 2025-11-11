/**
 * AI Service - Local AI/ML functions for smart expense features
 * Handles categorization, insights, predictions, and dispute resolution
 * No external API required - uses pattern matching and heuristics
 */

class AIService {
    constructor() {
        this.categoryKeywords = {
            'food': ['food', 'restaurant', 'dinner', 'lunch', 'breakfast', 'groceries', 'grocery', 'veggies', 'vegetables', 'milk', 'bread', 'eggs', 'chicken', 'mutton', 'fish', 'rice', 'dal', 'spices', 'market', 'bakery', 'cafe', 'coffee', 'tea', 'pizza', 'burger', 'biryani', 'dosa', 'samosa', 'snacks', 'chips', 'cookies', 'cake', 'sweets', 'dessert', 'candy', 'chocolate'],
            'utilities': ['electricity', 'water', 'gas', 'wifi', 'internet', 'phone', 'mobile', 'bill', 'electric', 'power', 'broadband', 'recharge'],
            'rent': ['rent', 'mortgage', 'housing', 'home', 'apartment', 'deposit'],
            'transport': ['taxi', 'uber', 'auto', 'bus', 'train', 'metro', 'fuel', 'gas', 'petrol', 'diesel', 'bike', 'car', 'travel', 'parking'],
            'entertainment': ['movie', 'cinema', 'music', 'game', 'stream', 'netflix', 'spotify', 'theatre', 'concert', 'show', 'party', 'club', 'bar', 'pub', 'sports', 'gym', 'fitness'],
            'shopping': ['clothes', 'shirt', 'pants', 'dress', 'shoes', 'shopping', 'retail', 'mall', 'store', 'purchase', 'buy', 'amazon', 'flipkart'],
            'healthcare': ['medicine', 'doctor', 'hospital', 'pharmacy', 'health', 'medical', 'treatment', 'vaccine', 'clinic'],
            'other': []
        };

        this.emotionalKeywords = {
            'sad': ['bad day', 'stressed', 'depressed', 'sad', 'upset', 'angry', 'frustrated', 'lonely', 'cry', 'crying'],
            'happy': ['happy', 'celebrate', 'party', 'fun', 'excited', 'celebration', 'treat', 'reward', 'joy', 'awesome'],
            'tired': ['tired', 'exhausted', 'lazy', 'sleepy', 'fatigue', 'worn out', 'drained']
        };

        this.budgetDefaults = {
            'food': 0.40,         // 40% of budget
            'utilities': 0.20,    // 20% of budget
            'rent': 0.25,         // 25% of budget
            'transport': 0.05,    // 5% of budget
            'entertainment': 0.05, // 5% of budget
            'shopping': 0.03,     // 3% of budget
            'healthcare': 0.02    // 2% of budget
        };

        // Chat history
        this.chatHistory = [];
        this.loadChatHistory();

        // OpenAI config (set via setOpenAIKey)
        this.openaiKey = null;
        this.openaiModel = 'gpt-3.5-turbo';
    }

    /**
     * Set OpenAI API key
     */
    setOpenAIKey(apiKey) {
        this.openaiKey = apiKey;
    }

    /**
     * Load chat history from localStorage
     */
    loadChatHistory() {
        try {
            const stored = localStorage.getItem('chat_history');
            this.chatHistory = stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.warn('Could not load chat history:', error);
            this.chatHistory = [];
        }
    }

    /**
     * Save chat history to localStorage
     */
    saveChatHistory() {
        try {
            localStorage.setItem('chat_history', JSON.stringify(this.chatHistory));
        } catch (error) {
            console.warn('Could not save chat history:', error);
        }
    }

    /**
     * Add message to chat history
     */
    addChatMessage(role, content) {
        this.chatHistory.push({
            role: role, // 'user' or 'assistant'
            content: content,
            timestamp: new Date().toISOString()
        });
        this.saveChatHistory();
    }

    /**
     * Get chat history for context
     */
    getChatContext(limit = 5) {
        return this.chatHistory.slice(-limit).map(msg => ({
            role: msg.role,
            content: msg.content
        }));
    }

    /**
     * Clear chat history
     */
    clearChatHistory() {
        this.chatHistory = [];
        localStorage.removeItem('chat_history');
    }

    // ==================== EXPENSE CATEGORIZATION ====================

    /**
     * Smart categorize expense based on title/description
     */
    categorizeExpense(title) {
        if (!title) return 'other';
        
        const lower = title.toLowerCase();
        
        for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
            for (const keyword of keywords) {
                if (lower.includes(keyword)) {
                    return category;
                }
            }
        }
        
        return 'other';
    }

    // ==================== MOOD DETECTION ====================

    /**
     * Detect emotional spending from text
     */
    detectMood(text) {
        if (!text) return null;
        
        const lower = text.toLowerCase();
        
        for (const [mood, keywords] of Object.entries(this.emotionalKeywords)) {
            for (const keyword of keywords) {
                if (lower.includes(keyword)) {
                    return mood;
                }
            }
        }
        
        return null;
    }

    /**
     * Get mood-based spending warning
     */
    getMoodWarning(mood) {
        const warnings = {
            'sad': '😔 We detected emotional spending. Consider taking a break before making more purchases.',
            'happy': '🎉 Celebration spending detected! Remember to keep an eye on your monthly budget.',
            'tired': '😴 Tired spending often leads to impulse buys. Consider a coffee break instead!'
        };
        
        return warnings[mood] || null;
    }

    // ==================== SMART SUGGESTIONS ====================

    /**
     * Suggest who should pay next based on spending history
     */
    suggestNextPayer(expenses, roommates) {
        if (!expenses.length || !roommates.length) return null;
        
        const paymentCount = {};
        const paymentAmount = {};
        
        // Count payments and amounts per person
        expenses.forEach(exp => {
            const payerId = exp.user_id || exp.paidBy;
            if (!paymentCount[payerId]) {
                paymentCount[payerId] = 0;
                paymentAmount[payerId] = 0;
            }
            paymentCount[payerId]++;
            paymentAmount[payerId] += (exp.amount || 0);
        });
        
        // Find person with highest payment percentage
        const totalPayments = Object.values(paymentAmount).reduce((a, b) => a + b, 0);
        let maxPayer = null;
        let maxPercentage = 0;
        
        for (const [payerId, amount] of Object.entries(paymentAmount)) {
            const percentage = (amount / totalPayments) * 100;
            if (percentage > maxPercentage) {
                maxPercentage = percentage;
                maxPayer = payerId;
            }
        }
        
        // Find person with lowest payment percentage to suggest
        let minPayer = null;
        let minPercentage = 100;
        
        for (const [payerId, amount] of Object.entries(paymentAmount)) {
            const percentage = (amount / totalPayments) * 100;
            if (percentage < minPercentage) {
                minPercentage = percentage;
                minPayer = payerId;
            }
        }
        
        const maxPayerName = roommates.find(r => (r.id || r.user_id) === maxPayer)?.name || 'Someone';
        const minPayerName = roommates.find(r => (r.id || r.user_id) === minPayer)?.name || 'Someone';
        
        return {
            suggestedPayer: minPayer,
            suggestion: `${maxPayerName} has paid ${maxPercentage.toFixed(0)}% of expenses. ${minPayerName} should consider paying next to balance it out.`,
            breakdown: paymentAmount
        };
    }

    // ==================== BUDGET PREDICTION ====================

    /**
     * Predict end-of-month total and warn if over budget
     */
    predictMonthlyTotal(expenses, monthlyBudget) {
        if (!expenses.length) return null;
        
        const now = new Date();
        const daysElapsed = now.getDate();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        
        const currentTotal = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        const projectedTotal = (currentTotal / daysElapsed) * daysInMonth;
        
        const overage = projectedTotal - monthlyBudget;
        
        return {
            currentTotal: currentTotal,
            projectedTotal: Math.round(projectedTotal),
            monthlyBudget: monthlyBudget,
            overage: Math.round(overage),
            percentage: Math.round((projectedTotal / monthlyBudget) * 100),
            warning: overage > 0 
                ? `⚠️ At your current rate, you'll spend ₹${Math.round(projectedTotal)}, which is ₹${Math.round(overage)} over your ₹${monthlyBudget} budget.`
                : `✅ On track! You'll likely spend ₹${Math.round(projectedTotal)}, which is ₹${Math.round(Math.abs(overage))} under budget.`
        };
    }

    // ==================== MONTHLY INSIGHTS ====================

    /**
     * Generate Spotify Wrapped-style spending summary
     */
    generateMonthlyInsights(expenses, roommates) {
        if (!expenses.length) return null;
        
        const total = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        const categoryBreakdown = {};
        
        // Calculate category breakdown
        expenses.forEach(exp => {
            const cat = exp.category || 'other';
            if (!categoryBreakdown[cat]) categoryBreakdown[cat] = 0;
            categoryBreakdown[cat] += (exp.amount || 0);
        });
        
        // Find top spending category
        let topCategory = null;
        let topAmount = 0;
        for (const [cat, amount] of Object.entries(categoryBreakdown)) {
            if (amount > topAmount) {
                topAmount = amount;
                topCategory = cat;
            }
        }
        
        // Calculate per-person breakdown
        const perPersonBreakdown = {};
        expenses.forEach(exp => {
            const payerId = exp.user_id || exp.paidBy;
            if (!perPersonBreakdown[payerId]) perPersonBreakdown[payerId] = 0;
            perPersonBreakdown[payerId] += (exp.amount || 0);
        });
        
        // Build insights
        const insights = [];
        insights.push(`💰 Total spent this month: ₹${total.toFixed(2)}`);
        insights.push(`🔥 Top category: ${topCategory} at ₹${topAmount.toFixed(2)} (${((topAmount / total) * 100).toFixed(0)}%)`);
        
        // Category percentages
        const sortedCategories = Object.entries(categoryBreakdown)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
        
        insights.push('📊 Spending breakdown:');
        sortedCategories.forEach(([cat, amount]) => {
            const pct = ((amount / total) * 100).toFixed(0);
            insights.push(`   ${cat}: ${pct}%`);
        });
        
        // Top spender
        let topSpender = null;
        let topSpend = 0;
        for (const [payerId, amount] of Object.entries(perPersonBreakdown)) {
            if (amount > topSpend) {
                topSpend = amount;
                topSpender = payerId;
            }
        }
        
        const topSpenderName = roommates.find(r => (r.id || r.user_id) === topSpender)?.name || 'Someone';
        insights.push(`👤 ${topSpenderName} covered ₹${topSpend.toFixed(2)} of expenses`);
        
        return {
            total,
            categoryBreakdown,
            topCategory,
            topSpender: topSpenderName,
            insights: insights.join('\n')
        };
    }

    // ==================== SAVING SUGGESTIONS ====================

    /**
     * Suggest personalized savings based on spending patterns
     */
    generateSavingsSuggestions(expenses, categoryBreakdown) {
        const suggestions = [];
        
        if (!categoryBreakdown) return suggestions;
        
        const total = Object.values(categoryBreakdown).reduce((a, b) => a + b, 0);
        
        // Food savings
        if (categoryBreakdown['food'] && (categoryBreakdown['food'] / total) > 0.35) {
            suggestions.push({
                category: 'food',
                saving: '₹600–₹900/month',
                tip: '🍳 Cooking 2 extra days weekly instead of ordering out',
                potential: Math.round(categoryBreakdown['food'] * 0.15)
            });
        }
        
        // Utilities savings
        if (categoryBreakdown['utilities']) {
            suggestions.push({
                category: 'utilities',
                saving: '₹200–₹300/month',
                tip: '📡 Switch to cheaper Wi-Fi plan or optimize phone recharge cycle',
                potential: Math.round(categoryBreakdown['utilities'] * 0.15)
            });
        }
        
        // Entertainment savings
        if (categoryBreakdown['entertainment'] && (categoryBreakdown['entertainment'] / total) > 0.08) {
            suggestions.push({
                category: 'entertainment',
                saving: '₹300–₹500/month',
                tip: '🎬 Share streaming subscriptions, reduce frequency of outings',
                potential: Math.round(categoryBreakdown['entertainment'] * 0.25)
            });
        }
        
        // Shopping savings
        if (categoryBreakdown['shopping'] && (categoryBreakdown['shopping'] / total) > 0.05) {
            suggestions.push({
                category: 'shopping',
                saving: '₹400–₹700/month',
                tip: '👕 Limit shopping to essentials, wait for sales',
                potential: Math.round(categoryBreakdown['shopping'] * 0.30)
            });
        }
        
        return suggestions;
    }

    // ==================== DISPUTE RESOLUTION ====================

    /**
     * Mediate and resolve roommate disputes about fairness
     */
    resolveDispute(expenses, roommates, claimText) {
        if (!expenses.length || !roommates.length) return null;
        
        const analysis = {
            claimText,
            analysis: '',
            recommendation: '',
            fair: true
        };
        
        // Count payments by roommate
        const paymentCount = {};
        const paymentOrder = {}; // Track who paid first
        
        expenses.forEach((exp, idx) => {
            const payerId = exp.user_id || exp.paidBy;
            if (!paymentCount[payerId]) {
                paymentCount[payerId] = 0;
                paymentOrder[payerId] = [];
            }
            paymentCount[payerId]++;
            paymentOrder[payerId].push(idx);
        });
        
        // Build analysis
        const sortedPayers = Object.entries(paymentCount).sort((a, b) => b[1] - a[1]);
        let analysisText = 'Payment history:\n';
        
        sortedPayers.forEach(([payerId, count]) => {
            const name = roommates.find(r => (r.id || r.user_id) === payerId)?.name || 'Unknown';
            analysisText += `  ${name}: paid ${count} times\n`;
        });
        
        // Recommendation
        if (sortedPayers.length >= 2) {
            const topPayer = sortedPayers[0];
            const secondPayer = sortedPayers[1];
            
            const topPayerName = roommates.find(r => (r.id || r.user_id) === topPayer[0])?.name || 'Someone';
            const secondPayerName = roommates.find(r => (r.id || r.user_id) === secondPayer[0])?.name || 'Someone';
            
            analysis.recommendation = `Based on history, ${topPayerName} has been covering more. ${secondPayerName} should pay the next bill to balance it.`;
            
            if (topPayer[1] - secondPayer[1] > 2) {
                analysis.fair = false;
                analysis.recommendation += ` This is important for fairness.`;
            }
        }
        
        analysis.analysis = analysisText;
        return analysis;
    }

    // ==================== OCR-LIKE TEXT EXTRACTION ====================

    /**
     * Parse common bill/receipt text formats
     * (Mock OCR - in production would use Tesseract.js or Google Vision)
     */
    parseReceiptText(text) {
        if (!text) return null;
        
        const receipt = {
            amount: null,
            shopName: null,
            category: null,
            date: null,
            confidence: 0
        };
        
        // Look for amount (₹ or numbers)
        const amountMatch = text.match(/[₹$]?\s*(\d+(?:\.\d{2})?)/);
        if (amountMatch) {
            receipt.amount = parseFloat(amountMatch[1]);
            receipt.confidence += 0.3;
        }
        
        // Look for shop name (usually capitalized words at start or after "from")
        const shopMatch = text.match(/(?:from|at|paid at|receipt from)?\s*([A-Z][a-zA-Z\s]+)/i);
        if (shopMatch) {
            receipt.shopName = shopMatch[1].trim();
            receipt.confidence += 0.2;
        }
        
        // Auto-categorize based on text
        receipt.category = this.categorizeExpense(text);
        receipt.confidence += 0.2;
        
        // Look for date
        const dateMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
        if (dateMatch) {
            receipt.date = `${dateMatch[3]}-${dateMatch[2].padStart(2, '0')}-${dateMatch[1].padStart(2, '0')}`;
            receipt.confidence += 0.3;
        }
        
        return receipt;
    }

    // ==================== VOICE-LIKE TEXT PARSING ====================

    /**
     * Parse natural language expense entries
     * Example: "I paid 420 rupees for dinner today"
     */
    parseExpenseFromText(text) {
        if (!text) return null;
        
        const expense = {
            amount: null,
            title: null,
            category: null,
            paid: true
        };
        
        // Extract amount
        const amountMatch = text.match(/(\d+(?:\.\d{2})?)\s*(?:rupees|rs|₹|bucks|dollars)/i);
        if (amountMatch) {
            expense.amount = parseFloat(amountMatch[1]);
        }
        
        // Extract what was bought (text after "for" or "on")
        const itemMatch = text.match(/(?:for|on|bought|purchased)\s+([a-zA-Z\s]+?)(?:\s+(?:today|yesterday|on|at|from))?$/i);
        if (itemMatch) {
            expense.title = itemMatch[1].trim();
            expense.category = this.categorizeExpense(expense.title);
        }
        
        return expense;
    }

    // ==================== CHAT ASSISTANT ====================

    /**
     * Respond to common chat queries about expenses
     */
    chatRespond(query, expenses, roommates, settlements) {
        if (!query) return null;
        
        const lower = query.toLowerCase();
        
        // Query: How much do I owe?
        if (lower.includes('owe') || lower.includes('balance') || lower.includes('debt')) {
            if (settlements && settlements.length > 0) {
                let response = '📊 Settlement Summary:\n';
                settlements.forEach(s => {
                    response += `${s.from.name} owes ₹${s.amount.toFixed(2)} to ${s.to.name}\n`;
                });
                return response;
            }
            return '✅ Everyone is settled up!';
        }
        
        // Query: Total expenses
        if (lower.includes('total') || lower.includes('spent')) {
            const total = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
            return `💰 Total expenses: ₹${total.toFixed(2)}`;
        }
        
        // Query: Who paid most
        if (lower.includes('paid most') || lower.includes('paid the most')) {
            const paymentAmount = {};
            expenses.forEach(exp => {
                const payerId = exp.user_id || exp.paidBy;
                if (!paymentAmount[payerId]) paymentAmount[payerId] = 0;
                paymentAmount[payerId] += (exp.amount || 0);
            });
            
            const topPayer = Object.entries(paymentAmount).sort((a, b) => b[1] - a[1])[0];
            const topPayerName = roommates.find(r => (r.id || r.user_id) === topPayer[0])?.name || 'Someone';
            return `👤 ${topPayerName} paid ₹${topPayer[1].toFixed(2)}, the most this month.`;
        }
        
        // Default response
        return '🤔 I can help with:\n• "How much do I owe?"\n• "Total spent?"\n• "Who paid most?"\nOr just add new expenses naturally!';
    }

    /**
     * Call OpenAI for smart chat response (requires API key)
     */
    async getSmartResponse(query, expenses, roommates) {
        if (!this.openaiKey) {
            console.warn('OpenAI API key not set, using local response');
            return this.chatRespond(query, expenses, roommates, null);
        }

        try {
            // Build context from recent chat and expense data
            const context = `
User query: "${query}"

Expense context:
- Total expenses: ₹${expenses.reduce((s, e) => s + (e.amount || 0), 0).toFixed(2)}
- Number of expenses: ${expenses.length}
- Roommates: ${roommates.map(r => r.name).join(', ')}

Respond helpfully and briefly as an AI expense assistant. If user wants to add an expense, suggest the format "I paid X for Y".`;

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.openaiKey}`
                },
                body: JSON.stringify({
                    model: this.openaiModel,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a helpful AI expense assistant for a roommate expense splitting app. Be concise and helpful. Focus on clarifying expense amounts, suggesting fair splits, and answering questions about shared expenses.'
                        },
                        ...this.getChatContext(3),
                        {
                            role: 'user',
                            content: context
                        }
                    ],
                    max_tokens: 150,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }

            const data = await response.json();
            const assistantMessage = data.choices[0]?.message?.content || null;

            if (assistantMessage) {
                return assistantMessage;
            } else {
                console.warn('No response from OpenAI, falling back to local');
                return this.chatRespond(query, expenses, roommates, null);
            }
        } catch (error) {
            console.error('OpenAI request failed:', error);
            return this.chatRespond(query, expenses, roommates, null);
        }
    }
}

// Export service
window.AIService = AIService;
