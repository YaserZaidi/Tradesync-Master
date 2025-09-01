// Multi-Account Trading System JavaScript

class TradingSystem {
    constructor() {
        this.accounts = [
            {
                id: "TDV001",
                name: "Personal Trading Account",
                type: "Live",
                balance: 50000,
                equity: 52150,
                unrealizedPL: 2150,
                dayPL: 850,
                isMaster: true,
                isConnected: true,
                riskSettings: {
                    maxDailyLoss: 2000,
                    maxPositionSize: 10,
                    positionSizing: "fixed",
                    fixedSize: 2
                }
            },
            {
                id: "APEX001",
                name: "Apex Funded Account 1",
                type: "Prop",
                balance: 25000,
                equity: 24750,
                unrealizedPL: -250,
                dayPL: 320,
                isMaster: false,
                isConnected: true,
                riskSettings: {
                    maxDailyLoss: 1000,
                    maxPositionSize: 5,
                    positionSizing: "percentage",
                    percentage: 2.5
                }
            },
            {
                id: "APEX002",
                name: "Apex Funded Account 2",
                type: "Prop",
                balance: 25000,
                equity: 25480,
                unrealizedPL: 480,
                dayPL: 180,
                isMaster: false,
                isConnected: true,
                riskSettings: {
                    maxDailyLoss: 1000,
                    maxPositionSize: 5,
                    positionSizing: "risk",
                    riskPercentage: 1.0
                }
            },
            {
                id: "TS001",
                name: "TopStep Account",
                type: "Prop",
                balance: 50000,
                equity: 49200,
                unrealizedPL: -800,
                dayPL: -450,
                isMaster: false,
                isConnected: false,
                riskSettings: {
                    maxDailyLoss: 2000,
                    maxPositionSize: 8,
                    positionSizing: "fixed",
                    fixedSize: 3
                }
            }
        ];

        this.instruments = [
            {
                symbol: "ES",
                name: "E-mini S&P 500",
                currentPrice: 5845.25,
                change: 12.50,
                changePercent: 0.21,
                tickSize: 0.25,
                tickValue: 12.50
            },
            {
                symbol: "NQ",
                name: "E-mini Nasdaq 100",
                currentPrice: 20150.50,
                change: -25.75,
                changePercent: -0.13,
                tickSize: 0.25,
                tickValue: 5.00
            },
            {
                symbol: "YM",
                name: "Mini Dow Jones",
                currentPrice: 43875.00,
                change: 85.00,
                changePercent: 0.19,
                tickSize: 1.00,
                tickValue: 5.00
            },
            {
                symbol: "RTY",
                name: "E-mini Russell 2000",
                currentPrice: 2285.40,
                change: -8.20,
                changePercent: -0.36,
                tickSize: 0.10,
                tickValue: 5.00
            }
        ];

        this.tradeHistory = [
            {
                id: "T001",
                timestamp: "2025-09-01T14:30:00Z",
                masterAccount: "TDV001",
                symbol: "ES",
                side: "Buy",
                quantity: 2,
                price: 5842.75,
                status: "Filled",
                followers: [
                    {account: "APEX001", quantity: 1, price: 5842.75, status: "Filled"},
                    {account: "APEX002", quantity: 1, price: 5843.00, status: "Filled"}
                ]
            },
            {
                id: "T002",
                timestamp: "2025-09-01T13:15:00Z",
                masterAccount: "TDV001",
                symbol: "NQ",
                side: "Sell",
                quantity: 1,
                price: 20165.25,
                status: "Filled",
                followers: [
                    {account: "APEX001", quantity: 1, price: 20165.00, status: "Filled"},
                    {account: "APEX002", quantity: 1, price: 20164.75, status: "Filled"}
                ]
            }
        ];

        this.currentPositions = [
            {
                account: "TDV001",
                symbol: "ES",
                side: "Long",
                quantity: 2,
                avgPrice: 5842.75,
                currentPrice: 5845.25,
                unrealizedPL: 125.00,
                dayPL: 125.00
            },
            {
                account: "APEX001",
                symbol: "ES",
                side: "Long",
                quantity: 1,
                avgPrice: 5842.75,
                currentPrice: 5845.25,
                unrealizedPL: 62.50,
                dayPL: 62.50
            }
        ];

        this.selectedInstrument = "ES";
        this.pendingTrade = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderAccounts();
        this.renderInstruments();
        this.renderPositions();
        this.renderHistory();
        this.updateOverviewStats();
        this.startPriceUpdates();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Trade form
        document.getElementById('tradeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.calculateTradeDistribution();
        });

        // Order type change
        document.getElementById('orderTypeSelect').addEventListener('change', (e) => {
            this.toggleLimitPriceRow(e.target.value === 'Limit');
        });

        // Instrument selection
        document.addEventListener('click', (e) => {
            if (e.target.closest('.instrument-card')) {
                this.selectInstrument(e.target.closest('.instrument-card').dataset.symbol);
            }
        });

        // Trade execution buttons
        document.getElementById('executeTradeBtn').addEventListener('click', () => {
            this.showTradeConfirmation();
        });

        document.getElementById('cancelTradeBtn').addEventListener('click', () => {
            this.clearTradeDistribution();
        });

        // Modal controls
        document.getElementById('closeModalBtn').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('modalCancelBtn').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('modalConfirmBtn').addEventListener('click', () => {
            this.executeTrade();
        });

        // Emergency flatten all
        document.getElementById('flattenAllBtn').addEventListener('click', () => {
            this.flattenAllPositions();
        });

        // Account refresh
        document.getElementById('refreshAccountsBtn').addEventListener('click', () => {
            this.refreshAccounts();
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });
    }

    renderAccounts() {
        const container = document.getElementById('accountsContainer');
        const masterAccount = this.accounts.find(acc => acc.isMaster);
        document.getElementById('masterAccountName').textContent = masterAccount ? masterAccount.name : 'None';

        container.innerHTML = this.accounts.map(account => `
            <div class="account-card ${account.isMaster ? 'master' : ''} ${!account.isConnected ? 'disconnected' : ''}">
                <div class="account-header">
                    <div class="account-info">
                        <h4 class="account-name">${account.name}</h4>
                        <div class="account-type">${account.type} Account</div>
                    </div>
                    <div class="account-status">
                        ${account.isMaster ? '<span class="master-badge">MASTER</span>' : ''}
                        <div class="connection-status">
                            <span class="status-dot ${account.isConnected ? 'connected' : ''}"></span>
                            <span class="status-text">${account.isConnected ? 'Connected' : 'Disconnected'}</span>
                        </div>
                    </div>
                </div>
                <div class="account-metrics">
                    <div class="metric">
                        <div class="metric-label">Balance</div>
                        <div class="metric-value">$${account.balance.toLocaleString()}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Equity</div>
                        <div class="metric-value">$${account.equity.toLocaleString()}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Unrealized P&L</div>
                        <div class="metric-value ${account.unrealizedPL >= 0 ? 'profit' : 'loss'}">
                            ${account.unrealizedPL >= 0 ? '+' : ''}$${account.unrealizedPL.toLocaleString()}
                        </div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Day P&L</div>
                        <div class="metric-value ${account.dayPL >= 0 ? 'profit' : 'loss'}">
                            ${account.dayPL >= 0 ? '+' : ''}$${account.dayPL.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderInstruments() {
        const container = document.getElementById('instrumentsGrid');
        container.innerHTML = this.instruments.map(instrument => `
            <div class="instrument-card ${instrument.symbol === this.selectedInstrument ? 'selected' : ''}" 
                 data-symbol="${instrument.symbol}">
                <div class="instrument-symbol">${instrument.symbol}</div>
                <div class="instrument-price">$${instrument.currentPrice.toLocaleString()}</div>
                <div class="instrument-change ${instrument.change >= 0 ? 'positive' : 'negative'}">
                    ${instrument.change >= 0 ? '+' : ''}${instrument.change} (${instrument.changePercent.toFixed(2)}%)
                </div>
            </div>
        `).join('');
    }

    selectInstrument(symbol) {
        this.selectedInstrument = symbol;
        document.getElementById('symbolSelect').value = symbol;
        this.renderInstruments();
        
        // Update limit price if limit order
        if (document.getElementById('orderTypeSelect').value === 'Limit') {
            const instrument = this.instruments.find(i => i.symbol === symbol);
            document.getElementById('limitPriceInput').value = instrument.currentPrice;
        }
    }

    toggleLimitPriceRow(show) {
        const row = document.getElementById('limitPriceRow');
        row.style.display = show ? 'grid' : 'none';
        
        if (show) {
            const instrument = this.instruments.find(i => i.symbol === this.selectedInstrument);
            document.getElementById('limitPriceInput').value = instrument.currentPrice;
        }
    }

    calculateTradeDistribution() {
        const formData = {
            symbol: document.getElementById('symbolSelect').value,
            direction: document.getElementById('directionSelect').value,
            quantity: parseInt(document.getElementById('quantityInput').value),
            orderType: document.getElementById('orderTypeSelect').value,
            limitPrice: parseFloat(document.getElementById('limitPriceInput').value) || null,
            stopLoss: parseFloat(document.getElementById('stopLossInput').value) || null,
            takeProfit: parseFloat(document.getElementById('takeProfitInput').value) || null
        };

        const masterAccount = this.accounts.find(acc => acc.isMaster);
        const followerAccounts = this.accounts.filter(acc => !acc.isMaster && acc.isConnected);
        
        if (!masterAccount) {
            alert('No master account selected');
            return;
        }

        // Calculate position sizes for each account
        const distribution = [];
        
        // Master account
        distribution.push({
            account: masterAccount,
            quantity: formData.quantity,
            reasoning: "Master account - original quantity"
        });

        // Follower accounts
        followerAccounts.forEach(account => {
            let calculatedQty = 0;
            let reasoning = "";

            switch (account.riskSettings.positionSizing) {
                case 'fixed':
                    calculatedQty = account.riskSettings.fixedSize;
                    reasoning = `Fixed size: ${account.riskSettings.fixedSize} contracts`;
                    break;
                    
                case 'percentage':
                    const ratioQty = Math.floor((formData.quantity * account.equity / masterAccount.equity) * (account.riskSettings.percentage / 100) * 100);
                    calculatedQty = Math.min(ratioQty, account.riskSettings.maxPositionSize);
                    reasoning = `${account.riskSettings.percentage}% of account ratio`;
                    break;
                    
                case 'risk':
                    const instrument = this.instruments.find(i => i.symbol === formData.symbol);
                    const riskAmount = account.equity * (account.riskSettings.riskPercentage / 100);
                    const pricePerTick = instrument.tickValue;
                    const assumedRiskTicks = 10; // Assume 10 ticks risk per contract
                    const riskPerContract = assumedRiskTicks * pricePerTick;
                    calculatedQty = Math.floor(riskAmount / riskPerContract);
                    calculatedQty = Math.min(calculatedQty, account.riskSettings.maxPositionSize);
                    reasoning = `${account.riskSettings.riskPercentage}% risk-based sizing`;
                    break;
            }

            distribution.push({
                account,
                quantity: Math.max(1, calculatedQty), // Minimum 1 contract
                reasoning
            });
        });

        this.pendingTrade = {
            formData,
            distribution
        };

        this.renderTradeDistribution();
    }

    renderTradeDistribution() {
        const container = document.getElementById('distributionContent');
        const actions = document.getElementById('distributionActions');
        
        if (!this.pendingTrade) {
            container.innerHTML = '<div class="empty-state">Fill out the trade form to see distribution preview</div>';
            actions.style.display = 'none';
            return;
        }

        const { formData, distribution } = this.pendingTrade;
        const instrument = this.instruments.find(i => i.symbol === formData.symbol);
        
        container.innerHTML = `
            <div class="trade-summary">
                <h4>Trade Summary</h4>
                <p><strong>Instrument:</strong> ${formData.symbol} - ${instrument.name}</p>
                <p><strong>Direction:</strong> ${formData.direction}</p>
                <p><strong>Order Type:</strong> ${formData.orderType}</p>
                ${formData.limitPrice ? `<p><strong>Limit Price:</strong> $${formData.limitPrice}</p>` : ''}
                ${formData.stopLoss ? `<p><strong>Stop Loss:</strong> $${formData.stopLoss}</p>` : ''}
                ${formData.takeProfit ? `<p><strong>Take Profit:</strong> $${formData.takeProfit}</p>` : ''}
            </div>
            <div class="distribution-list">
                ${distribution.map(item => `
                    <div class="distribution-item">
                        <div class="distribution-account">
                            ${item.account.name} ${item.account.isMaster ? '(Master)' : ''}
                        </div>
                        <div class="distribution-details">
                            <div><strong>Quantity:</strong> ${item.quantity}</div>
                            <div><strong>Value:</strong> $${(item.quantity * instrument.currentPrice).toLocaleString()}</div>
                            <div><strong>Method:</strong> ${item.reasoning}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        actions.style.display = 'flex';
    }

    clearTradeDistribution() {
        this.pendingTrade = null;
        this.renderTradeDistribution();
    }

    showTradeConfirmation() {
        const modal = document.getElementById('tradeConfirmationModal');
        const modalBody = document.getElementById('modalBody');
        
        if (!this.pendingTrade) return;
        
        const { formData, distribution } = this.pendingTrade;
        const totalContracts = distribution.reduce((sum, item) => sum + item.quantity, 0);
        const instrument = this.instruments.find(i => i.symbol === formData.symbol);
        const totalValue = totalContracts * instrument.currentPrice;
        
        modalBody.innerHTML = `
            <div class="confirmation-summary">
                <h4>Confirm Trade Execution</h4>
                <p>You are about to execute the following trades:</p>
                
                <div class="summary-stats">
                    <div class="stat-item">
                        <span class="stat-label">Total Contracts:</span>
                        <span class="stat-value">${totalContracts}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Total Value:</span>
                        <span class="stat-value">$${totalValue.toLocaleString()}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Accounts:</span>
                        <span class="stat-value">${distribution.length}</span>
                    </div>
                </div>
                
                <div class="trade-breakdown">
                    ${distribution.map(item => `
                        <div class="breakdown-item">
                            <strong>${item.account.name}:</strong> ${item.quantity} contracts
                        </div>
                    `).join('')}
                </div>
                
                <p class="warning-text">This action cannot be undone. Please confirm to execute all trades.</p>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    hideModal() {
        document.getElementById('tradeConfirmationModal').classList.add('hidden');
    }

    async executeTrade() {
        if (!this.pendingTrade) return;
        
        const { formData, distribution } = this.pendingTrade;
        const tradeId = 'T' + String(this.tradeHistory.length + 1).padStart(3, '0');
        
        // Simulate trade execution with realistic delays
        const masterTrade = distribution.find(d => d.account.isMaster);
        const followers = distribution.filter(d => !d.account.isMaster);
        
        const newTrade = {
            id: tradeId,
            timestamp: new Date().toISOString(),
            masterAccount: masterTrade.account.id,
            symbol: formData.symbol,
            side: formData.direction,
            quantity: masterTrade.quantity,
            price: this.getExecutionPrice(formData),
            status: "Filled",
            followers: followers.map(f => ({
                account: f.account.id,
                quantity: f.quantity,
                price: this.getExecutionPrice(formData, 0.1), // Slight slippage
                status: "Filled"
            }))
        };
        
        // Add to trade history
        this.tradeHistory.unshift(newTrade);
        
        // Update positions
        this.updatePositionsAfterTrade(newTrade);
        
        // Update account balances and P&L (simplified)
        this.updateAccountsAfterTrade(newTrade);
        
        // Refresh UI
        this.renderHistory();
        this.renderPositions();
        this.renderAccounts();
        this.updateOverviewStats();
        
        // Clear pending trade and hide modal
        this.clearTradeDistribution();
        this.hideModal();
        
        // Show success message
        this.showTradeExecutedNotification(tradeId);
    }

    getExecutionPrice(formData, slippage = 0) {
        const instrument = this.instruments.find(i => i.symbol === formData.symbol);
        let price = instrument.currentPrice;
        
        if (formData.orderType === 'Limit' && formData.limitPrice) {
            price = formData.limitPrice;
        }
        
        // Add small random slippage for realism
        if (slippage > 0) {
            const randomSlippage = (Math.random() - 0.5) * slippage;
            price += randomSlippage;
        }
        
        return Math.round(price / instrument.tickSize) * instrument.tickSize;
    }

    updatePositionsAfterTrade(trade) {
        // Simplified position update logic
        const instrument = this.instruments.find(i => i.symbol === trade.symbol);
        
        // Update master account position
        this.updateAccountPosition(trade.masterAccount, trade.symbol, trade.side, trade.quantity, trade.price);
        
        // Update follower positions
        trade.followers.forEach(follower => {
            this.updateAccountPosition(follower.account, trade.symbol, trade.side, follower.quantity, follower.price);
        });
    }

    updateAccountPosition(accountId, symbol, side, quantity, price) {
        const existingPos = this.currentPositions.find(p => p.account === accountId && p.symbol === symbol);
        const instrument = this.instruments.find(i => i.symbol === symbol);
        
        if (existingPos) {
            // Update existing position
            if (existingPos.side === side) {
                // Same side - add to position
                const totalQty = existingPos.quantity + quantity;
                existingPos.avgPrice = (existingPos.avgPrice * existingPos.quantity + price * quantity) / totalQty;
                existingPos.quantity = totalQty;
            } else {
                // Opposite side - reduce or reverse position
                if (quantity >= existingPos.quantity) {
                    // Reverse position
                    existingPos.quantity = quantity - existingPos.quantity;
                    existingPos.side = side;
                    existingPos.avgPrice = price;
                } else {
                    // Reduce position
                    existingPos.quantity -= quantity;
                }
            }
        } else {
            // Create new position
            this.currentPositions.push({
                account: accountId,
                symbol: symbol,
                side: side === 'Buy' ? 'Long' : 'Short',
                quantity: quantity,
                avgPrice: price,
                currentPrice: instrument.currentPrice,
                unrealizedPL: 0,
                dayPL: 0
            });
        }
        
        // Recalculate P&L
        this.recalculatePositionPL();
    }

    updateAccountsAfterTrade(trade) {
        // Simplified account update - in real implementation this would be more complex
        const tradeValue = trade.price * trade.quantity;
        
        // Update master account
        const masterAccount = this.accounts.find(a => a.id === trade.masterAccount);
        if (masterAccount) {
            masterAccount.dayPL += Math.random() * 100 - 50; // Simulate P&L change
        }
        
        // Update follower accounts
        trade.followers.forEach(follower => {
            const account = this.accounts.find(a => a.id === follower.account);
            if (account) {
                account.dayPL += Math.random() * 50 - 25;
            }
        });
    }

    recalculatePositionPL() {
        this.currentPositions.forEach(position => {
            const instrument = this.instruments.find(i => i.symbol === position.symbol);
            const priceDiff = instrument.currentPrice - position.avgPrice;
            const multiplier = position.side === 'Long' ? 1 : -1;
            position.unrealizedPL = priceDiff * position.quantity * instrument.tickValue / instrument.tickSize * multiplier;
            position.currentPrice = instrument.currentPrice;
        });
        
        // Update account unrealized P&L
        this.accounts.forEach(account => {
            const accountPositions = this.currentPositions.filter(p => p.account === account.id);
            account.unrealizedPL = accountPositions.reduce((sum, pos) => sum + pos.unrealizedPL, 0);
            account.equity = account.balance + account.unrealizedPL;
        });
    }

    renderPositions() {
        const container = document.getElementById('positionsTable');
        const totalUnrealized = this.currentPositions.reduce((sum, pos) => sum + pos.unrealizedPL, 0);
        
        document.getElementById('totalUnrealizedPL').textContent = 
            `${totalUnrealized >= 0 ? '+' : ''}$${totalUnrealized.toLocaleString()}`;
        document.getElementById('totalUnrealizedPL').className = 
            `summary-value ${totalUnrealized >= 0 ? 'profit' : 'loss'}`;
        document.getElementById('openPositionsCount').textContent = this.currentPositions.length;

        if (this.currentPositions.length === 0) {
            container.innerHTML = '<div class="empty-state">No open positions</div>';
            return;
        }

        container.innerHTML = `
            <div class="table-header">
                <div class="table-cell">Account</div>
                <div class="table-cell">Symbol</div>
                <div class="table-cell">Side</div>
                <div class="table-cell">Quantity</div>
                <div class="table-cell">Avg Price</div>
                <div class="table-cell">Current Price</div>
                <div class="table-cell">P&L</div>
            </div>
            ${this.currentPositions.map(position => {
                const account = this.accounts.find(a => a.id === position.account);
                return `
                    <div class="table-row">
                        <div class="table-cell">${account ? account.name : position.account}</div>
                        <div class="table-cell">${position.symbol}</div>
                        <div class="table-cell">${position.side}</div>
                        <div class="table-cell">${position.quantity}</div>
                        <div class="table-cell">$${position.avgPrice.toLocaleString()}</div>
                        <div class="table-cell">$${position.currentPrice.toLocaleString()}</div>
                        <div class="table-cell ${position.unrealizedPL >= 0 ? 'profit' : 'loss'}">
                            ${position.unrealizedPL >= 0 ? '+' : ''}$${position.unrealizedPL.toLocaleString()}
                        </div>
                    </div>
                `;
            }).join('')}
        `;
    }

    renderHistory() {
        const container = document.getElementById('historyTable');
        
        if (this.tradeHistory.length === 0) {
            container.innerHTML = '<div class="empty-state">No trade history</div>';
            return;
        }

        container.innerHTML = `
            <div class="table-header">
                <div class="table-cell">Time</div>
                <div class="table-cell">Symbol</div>
                <div class="table-cell">Side</div>
                <div class="table-cell">Quantity</div>
                <div class="table-cell">Price</div>
                <div class="table-cell">Status</div>
                <div class="table-cell">Followers</div>
            </div>
            ${this.tradeHistory.map(trade => `
                <div class="table-row">
                    <div class="table-cell">${new Date(trade.timestamp).toLocaleTimeString()}</div>
                    <div class="table-cell">${trade.symbol}</div>
                    <div class="table-cell">${trade.side}</div>
                    <div class="table-cell">${trade.quantity}</div>
                    <div class="table-cell">$${trade.price.toLocaleString()}</div>
                    <div class="table-cell">
                        <span class="trade-status ${trade.status.toLowerCase()}">${trade.status}</span>
                    </div>
                    <div class="table-cell">${trade.followers.length}</div>
                </div>
            `).join('')}
        `;
    }

    updateOverviewStats() {
        const totalEquity = this.accounts.reduce((sum, acc) => sum + acc.equity, 0);
        const totalPL = this.accounts.reduce((sum, acc) => sum + acc.dayPL, 0);
        const connectedCount = this.accounts.filter(acc => acc.isConnected).length;
        
        document.getElementById('totalEquity').textContent = `$${totalEquity.toLocaleString()}`;
        document.getElementById('totalPL').textContent = `${totalPL >= 0 ? '+' : ''}$${totalPL.toLocaleString()}`;
        document.getElementById('totalPL').className = `stat-value ${totalPL >= 0 ? 'profit' : 'loss'}`;
        document.getElementById('connectedCount').textContent = `${connectedCount}/${this.accounts.length}`;
    }

    startPriceUpdates() {
        // Simulate real-time price updates
        setInterval(() => {
            this.instruments.forEach(instrument => {
                const volatility = 0.001; // 0.1% volatility
                const change = (Math.random() - 0.5) * 2 * volatility * instrument.currentPrice;
                const oldPrice = instrument.currentPrice;
                instrument.currentPrice += change;
                instrument.currentPrice = Math.round(instrument.currentPrice / instrument.tickSize) * instrument.tickSize;
                
                instrument.change = instrument.currentPrice - oldPrice;
                instrument.changePercent = (instrument.change / oldPrice) * 100;
            });
            
            this.renderInstruments();
            this.recalculatePositionPL();
            this.renderPositions();
            this.renderAccounts();
            this.updateOverviewStats();
        }, 2000); // Update every 2 seconds
    }

    flattenAllPositions() {
        if (confirm('Are you sure you want to close ALL positions across ALL accounts? This action cannot be undone.')) {
            // Simulate closing all positions
            this.currentPositions.forEach(position => {
                const account = this.accounts.find(a => a.id === position.account);
                if (account) {
                    account.dayPL += position.unrealizedPL;
                    account.unrealizedPL = 0;
                }
            });
            
            this.currentPositions = [];
            this.renderPositions();
            this.renderAccounts();
            this.updateOverviewStats();
            
            alert('All positions have been flattened successfully.');
        }
    }

    refreshAccounts() {
        // Simulate account refresh
        const btn = document.getElementById('refreshAccountsBtn');
        btn.textContent = 'Refreshing...';
        btn.disabled = true;
        
        setTimeout(() => {
            // Simulate some minor changes in account data
            this.accounts.forEach(account => {
                if (account.isConnected) {
                    account.dayPL += (Math.random() - 0.5) * 10;
                }
            });
            
            this.renderAccounts();
            this.updateOverviewStats();
            
            btn.textContent = 'Refresh';
            btn.disabled = false;
        }, 1500);
    }

    showTradeExecutedNotification(tradeId) {
        // Simple notification - in a real app this would be a toast or similar
        const notification = document.createElement('div');
        notification.className = 'notification success';
        notification.textContent = `Trade ${tradeId} executed successfully across all accounts!`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--color-success);
            color: var(--color-btn-primary-text);
            padding: var(--space-12) var(--space-16);
            border-radius: var(--radius-base);
            z-index: 1001;
            font-weight: var(--font-weight-medium);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize the trading system when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TradingSystem();
});