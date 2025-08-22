// Sistema de Gerenciamento de Usuários e Datas
class UserManager {
    constructor() {
        this.currentUser = null;
        this.savedDates = {};
        this.init();
    }

    init() {
        this.loadUserFromStorage();
        this.setupLoginSystem();
        this.setupLogoutSystem();
    }

    loadUserFromStorage() {
        const savedUser = localStorage.getItem('countdownTimerUser');
        if (savedUser) {
            this.currentUser = savedUser;
            this.loadSavedDates();
            this.showTimerArea();
        }
    }

    setupLoginSystem() {
        const loginBtn = document.getElementById('loginBtn');
        const usernameInput = document.getElementById('usernameInput');

        loginBtn.addEventListener('click', () => this.login());
        usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });
    }

    setupLogoutSystem() {
        const logoutBtn = document.getElementById('logoutBtn');
        logoutBtn.addEventListener('click', () => this.logout());
    }

    login() {
        const usernameInput = document.getElementById('usernameInput');
        const username = usernameInput.value.trim();

        if (username.length < 2) {
            this.showNotification('Digite um nome válido (mínimo 2 caracteres)', 'warning');
            return;
        }

        this.currentUser = username;
        localStorage.setItem('countdownTimerUser', username);
        this.loadSavedDates();
        this.showTimerArea();
        this.showNotification(`Bem-vindo, ${username}!`, 'success');
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('countdownTimerUser');
        this.hideTimerArea();
        this.showNotification('Logout realizado com sucesso!', 'info');
    }

    showTimerArea() {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('timerArea').style.display = 'block';
        document.getElementById('currentUser').textContent = this.currentUser;
    }

    hideTimerArea() {
        document.getElementById('loginSection').style.display = 'flex';
        document.getElementById('timerArea').style.display = 'none';
        document.getElementById('usernameInput').value = '';
    }

    loadSavedDates() {
        const savedDatesKey = `countdownTimerDates_${this.currentUser}`;
        const saved = localStorage.getItem(savedDatesKey);
        this.savedDates = saved ? JSON.parse(saved) : {};
        this.updateSavedDatesDisplay();
    }

    saveDate(name, date) {
        if (!name || !date) return false;

        const dateKey = `date_${Date.now()}`;
        this.savedDates[dateKey] = {
            name: name,
            date: date,
            timestamp: Date.now()
        };

        const savedDatesKey = `countdownTimerDates_${this.currentUser}`;
        localStorage.setItem(savedDatesKey, JSON.stringify(this.savedDates));
        this.updateSavedDatesDisplay();
        return true;
    }

    deleteDate(dateKey) {
        delete this.savedDates[dateKey];
        const savedDatesKey = `countdownTimerDates_${this.currentUser}`;
        localStorage.setItem(savedDatesKey, JSON.stringify(this.savedDates));
        this.updateSavedDatesDisplay();
    }

    updateSavedDatesDisplay() {
        const savedDatesList = document.getElementById('savedDatesList');
        const noDatesMessage = document.getElementById('noDatesMessage');
        const dates = Object.entries(this.savedDates);

        if (dates.length === 0) {
            savedDatesList.style.display = 'none';
            noDatesMessage.style.display = 'block';
            return;
        }

        savedDatesList.style.display = 'grid';
        noDatesMessage.style.display = 'none';

        savedDatesList.innerHTML = dates.map(([key, dateData]) => `
            <div class="saved-date-item">
                <div class="date-info">
                    <div class="date-name">${dateData.name}</div>
                    <div class="date-value">${new Date(dateData.date).toLocaleDateString('pt-BR')}</div>
                </div>
                <div class="date-actions">
                    <button class="date-btn load" onclick="userManager.loadDate('${key}')">
                        <i class="fas fa-play"></i> Carregar
                    </button>
                    <button class="date-btn delete" onclick="userManager.deleteDate('${key}')">
                        <i class="fas fa-trash"></i> Excluir
                    </button>
                </div>
            </div>
        `).join('');
    }

    loadDate(dateKey) {
        const dateData = this.savedDates[dateKey];
        if (dateData) {
            document.getElementById('targetDate').value = dateData.date;
            countdownTimer.setDateFromCalendar();
            this.showNotification(`Data "${dateData.name}" carregada!`, 'success');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('hidden');
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            warning: 'exclamation-triangle',
            error: 'times-circle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

// Classe principal do Timer
class CountdownTimer {
    constructor() {
        this.remainingSeconds = 0;
        this.totalSeconds = 0;
        this.isRunning = false;
        this.interval = null;
        this.targetDate = null;
        this.initializeElements();
        this.bindEvents();
        this.setupCalendar();
    }

    initializeElements() {
        // Elementos do calendário
        this.targetDateInput = document.getElementById('targetDate');
        this.setDateBtn = document.getElementById('setDateBtn');
        
        // Elementos de entrada manual
        this.yearsInput = document.getElementById('years');
        this.monthsInput = document.getElementById('months');
        this.daysInput = document.getElementById('days');
        this.hoursInput = document.getElementById('hours');
        this.minutesInput = document.getElementById('minutes');
        this.secondsInput = document.getElementById('seconds');
        
        // Elementos de display
        this.displayYears = document.getElementById('displayYears');
        this.displayMonths = document.getElementById('displayMonths');
        this.displayDays = document.getElementById('displayDays');
        this.displayHours = document.getElementById('displayHours');
        this.displayMinutes = document.getElementById('displayMinutes');
        this.displaySeconds = document.getElementById('displaySeconds');
        
        // Botões de controle
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        // Elementos de progresso
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startTimer());
        this.pauseBtn.addEventListener('click', () => this.pauseTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
        this.setDateBtn.addEventListener('click', () => this.setDateFromCalendar());
        
        // Eventos para entrada manual
        [this.yearsInput, this.monthsInput, this.daysInput, this.hoursInput, this.minutesInput, this.secondsInput].forEach(input => {
            input.addEventListener('input', () => this.updateDisplayFromInputs());
        });

        // Evento para mudança de data no calendário
        this.targetDateInput.addEventListener('change', () => this.setDateFromCalendar());

        // Atalhos de teclado
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'd') {
                e.preventDefault();
                this.setDateBtn.click();
            }
        });
    }

    setupCalendar() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        this.targetDateInput.min = tomorrow.toISOString().split('T')[0];
        this.targetDateInput.value = tomorrow.toISOString().split('T')[0];
    }

    setDateFromCalendar() {
        const selectedDate = this.targetDateInput.value;
        if (!selectedDate) return;

        this.targetDate = selectedDate;
        this.pauseTimer();
        
        const timeDiff = this.calculateTimeRemaining();
        if (timeDiff > 0) {
            this.remainingSeconds = timeDiff;
            this.totalSeconds = timeDiff;
            this.updateManualInputs();
            this.startAutoCountdown();
            
            // Salvar a data
            const dateName = prompt('Digite um nome para esta data (ex: Aniversário, Casamento, etc.):');
            if (dateName && dateName.trim()) {
                userManager.saveDate(dateName.trim(), selectedDate);
            }
            
            userManager.showNotification('Data definida e timer iniciado automaticamente!', 'success');
        } else {
            userManager.showNotification('Por favor, selecione uma data futura!', 'warning');
        }
    }

    calculateTimeRemaining() {
        const target = new Date(this.targetDate);
        const now = new Date();
        const diff = target.getTime() - now.getTime();
        return Math.max(0, Math.floor(diff / 1000));
    }

    updateManualInputs() {
        const years = Math.floor(this.remainingSeconds / (365 * 24 * 3600));
        const months = Math.floor((this.remainingSeconds % (365 * 24 * 3600)) / (30 * 24 * 3600));
        const days = Math.floor((this.remainingSeconds % (30 * 24 * 3600)) / (24 * 3600));
        const hours = Math.floor((this.remainingSeconds % (24 * 3600)) / 3600);
        const minutes = Math.floor((this.remainingSeconds % 3600) / 60);
        const seconds = this.remainingSeconds % 60;

        this.yearsInput.value = years;
        this.monthsInput.value = months;
        this.daysInput.value = days;
        this.hoursInput.value = hours;
        this.minutesInput.value = minutes;
        this.secondsInput.value = seconds;
    }

    startAutoCountdown() {
        if (this.interval) clearInterval(this.interval);
        
        this.interval = setInterval(() => {
            if (this.remainingSeconds > 0) {
                this.remainingSeconds--;
                this.updateDisplay();
                this.updateProgress();
            } else {
                this.timerFinished();
            }
        }, 1000);

        this.isRunning = true;
        this.updateButtonStates();
        this.addVisualEffects();
    }

    startTimer() {
        if (this.remainingSeconds <= 0) {
            this.remainingSeconds = this.getTotalSeconds();
            this.totalSeconds = this.remainingSeconds;
        }

        if (this.remainingSeconds > 0) {
            this.startAutoCountdown();
        }
    }

    pauseTimer() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        this.isRunning = false;
        this.updateButtonStates();
        this.removeVisualEffects();
    }

    resetTimer() {
        this.pauseTimer();
        
        if (this.targetDate) {
            // Recarregar tempo da data selecionada
            const timeDiff = this.calculateTimeRemaining();
            if (timeDiff > 0) {
                this.remainingSeconds = timeDiff;
                this.totalSeconds = timeDiff;
                this.updateManualInputs();
            }
        } else {
            // Reset para valores padrão
            this.remainingSeconds = 30;
            this.totalSeconds = 30;
            this.updateManualInputs();
        }
        
        this.updateDisplay();
        this.updateProgress();
        this.removeVisualEffects();
    }

    getTotalSeconds() {
        return (
            parseInt(this.yearsInput.value || 0) * 365 * 24 * 3600 +
            parseInt(this.monthsInput.value || 0) * 30 * 24 * 3600 +
            parseInt(this.daysInput.value || 0) * 24 * 3600 +
            parseInt(this.hoursInput.value || 0) * 3600 +
            parseInt(this.minutesInput.value || 0) * 60 +
            parseInt(this.secondsInput.value || 0)
        );
    }

    updateDisplay() {
        const years = Math.floor(this.remainingSeconds / (365 * 24 * 3600));
        const months = Math.floor((this.remainingSeconds % (365 * 24 * 3600)) / (30 * 24 * 3600));
        const days = Math.floor((this.remainingSeconds % (30 * 24 * 3600)) / (24 * 3600));
        const hours = Math.floor((this.remainingSeconds % (24 * 3600)) / 3600);
        const minutes = Math.floor((this.remainingSeconds % 3600) / 60);
        const seconds = this.remainingSeconds % 60;

        this.displayYears.textContent = this.formatTime(years);
        this.displayMonths.textContent = this.formatTime(months);
        this.displayDays.textContent = this.formatTime(days);
        this.displayHours.textContent = this.formatTime(hours);
        this.displayMinutes.textContent = this.formatTime(minutes);
        this.displaySeconds.textContent = this.formatTime(seconds);
    }

    updateDisplayFromInputs() {
        this.remainingSeconds = this.getTotalSeconds();
        this.totalSeconds = this.remainingSeconds;
        this.updateDisplay();
        this.updateProgress();
    }

    formatTime(value) {
        return value.toString().padStart(2, '0');
    }

    updateProgress() {
        if (this.totalSeconds > 0) {
            const progress = ((this.totalSeconds - this.remainingSeconds) / this.totalSeconds) * 100;
            this.progressFill.style.width = `${progress}%`;
            this.progressText.textContent = `${Math.round(progress)}%`;
        }
    }

    updateButtonStates() {
        this.startBtn.disabled = this.isRunning;
        this.pauseBtn.disabled = !this.isRunning;
    }

    addVisualEffects() {
        document.querySelector('.timer-display').classList.add('timer-running');
    }

    removeVisualEffects() {
        document.querySelector('.timer-display').classList.remove('timer-running');
    }

    timerFinished() {
        this.pauseTimer();
        this.showNotification();
        this.playSound();
        this.addVisualEffects();
        
        setTimeout(() => {
            this.removeVisualEffects();
        }, 5000);
    }

    showNotification() {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Timer Finalizado!', {
                body: 'O tempo acabou!',
                icon: '/favicon.ico'
            });
        }
    }

    playSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.log('Erro ao tocar som:', error);
        }
    }
}

// Inicialização quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    // Solicitar permissão para notificações
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    // Inicializar o sistema
    window.userManager = new UserManager();
    window.countdownTimer = new CountdownTimer();
});
