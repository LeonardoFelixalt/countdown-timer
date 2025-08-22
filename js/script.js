// Classe principal do Timer
class CountdownTimer {
    constructor() {
        this.isRunning = false;
        this.isPaused = false;
        this.totalSeconds = 0;
        this.remainingSeconds = 0;
        this.interval = null;
        this.audioContext = null;
        this.targetDate = null;
        
        this.initializeElements();
        this.bindEvents();
        this.setupCalendar();
        this.updateDisplay();
        this.updateProgress();
    }
    
    // Inicializa os elementos do DOM
    initializeElements() {
        this.yearsInput = document.getElementById('years');
        this.monthsInput = document.getElementById('months');
        this.daysInput = document.getElementById('days');
        this.hoursInput = document.getElementById('hours');
        this.minutesInput = document.getElementById('minutes');
        this.secondsInput = document.getElementById('seconds');
        
        this.displayYears = document.getElementById('displayYears');
        this.displayMonths = document.getElementById('displayMonths');
        this.displayDays = document.getElementById('displayDays');
        this.displayHours = document.getElementById('displayHours');
        this.displayMinutes = document.getElementById('displayMinutes');
        this.displaySeconds = document.getElementById('displaySeconds');
        
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.setDateBtn = document.getElementById('setDateBtn');
        this.targetDateInput = document.getElementById('targetDate');
        
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        
        this.notification = document.getElementById('notification');
        this.timerCard = document.querySelector('.timer-card');
    }
    
    // Configura o calendário
    setupCalendar() {
        // Define a data mínima como hoje
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        this.targetDateInput.min = tomorrowStr;
        
        // Define uma data padrão (1 ano a partir de hoje)
        const defaultDate = new Date(today);
        defaultDate.setFullYear(defaultDate.getFullYear() + 1);
        this.targetDateInput.value = defaultDate.toISOString().split('T')[0];
        
        // Inicia automaticamente com a data padrão
        this.setDateFromCalendar();
    }
    
    // Vincula os eventos aos elementos
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startTimer());
        this.pauseBtn.addEventListener('click', () => this.pauseTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
        this.setDateBtn.addEventListener('click', () => this.setDateFromCalendar());
        
        // Atualiza automaticamente quando a data muda no input
        this.targetDateInput.addEventListener('change', () => {
            this.setDateFromCalendar();
        });
        
        // Validação dos inputs
        this.yearsInput.addEventListener('input', () => this.validateInput(this.yearsInput, 0, 999));
        this.monthsInput.addEventListener('input', () => this.validateInput(this.monthsInput, 0, 11));
        this.daysInput.addEventListener('input', () => this.validateInput(this.daysInput, 0, 365));
        this.hoursInput.addEventListener('input', () => this.validateInput(this.hoursInput, 0, 23));
        this.minutesInput.addEventListener('input', () => this.validateInput(this.minutesInput, 0, 59));
        this.secondsInput.addEventListener('input', () => this.validateInput(this.secondsInput, 0, 59));
        
        // Atualiza o display quando os inputs mudam
        this.yearsInput.addEventListener('input', () => this.updateDisplay());
        this.monthsInput.addEventListener('input', () => this.updateDisplay());
        this.hoursInput.addEventListener('input', () => this.updateDisplay());
        this.minutesInput.addEventListener('input', () => this.updateDisplay());
        this.secondsInput.addEventListener('input', () => this.updateDisplay());
        
        // Atualiza o progresso quando os inputs mudam
        this.yearsInput.addEventListener('input', () => this.updateProgress());
        this.monthsInput.addEventListener('input', () => this.updateProgress());
        this.daysInput.addEventListener('input', () => this.updateProgress());
        this.hoursInput.addEventListener('input', () => this.updateProgress());
        this.minutesInput.addEventListener('input', () => this.updateProgress());
        this.secondsInput.addEventListener('input', () => this.updateProgress());
    }
    
    // Define a data a partir do calendário
    setDateFromCalendar() {
        const targetDate = new Date(this.targetDateInput.value);
        const now = new Date();
        
        if (targetDate <= now) {
            this.showNotification('Por favor, escolha uma data futura!', 'warning');
            return;
        }
        
        this.targetDate = targetDate;
        
        // Para o timer atual se estiver rodando
        if (this.isRunning) {
            this.pauseTimer();
        }
        
        // Calcula o tempo restante
        this.calculateTimeRemaining();
        
        // Atualiza os inputs manuais
        this.updateManualInputs();
        
        // Atualiza o display e progresso
        this.updateDisplay();
        this.updateProgress();
        
        // Inicia automaticamente a contagem regressiva
        this.startAutoCountdown();
        
        this.showNotification(`Contando para ${targetDate.toLocaleDateString('pt-BR')}!`, 'success');
    }
    
    // Calcula o tempo restante até a data alvo
    calculateTimeRemaining() {
        const now = new Date();
        const diffTime = this.targetDate.getTime() - now.getTime();
        this.remainingSeconds = Math.floor(diffTime / 1000);
        this.totalSeconds = this.remainingSeconds;
    }
    
    // Atualiza os inputs manuais com o tempo calculado
    updateManualInputs() {
        const seconds = this.remainingSeconds;
        
        // Converte segundos para anos, meses, dias, etc.
        const years = Math.floor(seconds / (365.25 * 24 * 60 * 60));
        const months = Math.floor((seconds % (365.25 * 24 * 60 * 60)) / (30.44 * 24 * 60 * 60));
        const days = Math.floor((seconds % (30.44 * 24 * 60 * 60)) / (24 * 60 * 60));
        const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
        const minutes = Math.floor((seconds % (60 * 60)) / 60);
        const secs = seconds % 60;
        
        // Atualiza os inputs
        this.yearsInput.value = years;
        this.monthsInput.value = months;
        this.daysInput.value = days;
        this.hoursInput.value = hours;
        this.minutesInput.value = minutes;
        this.secondsInput.value = secs;
    }
    
    // Inicia automaticamente a contagem regressiva
    startAutoCountdown() {
        if (this.interval) {
            clearInterval(this.interval);
        }
        
        this.isRunning = true;
        this.isPaused = false;
        
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        this.timerCard.classList.add('timer-running');
        this.timerCard.classList.remove('timer-warning');
        
        this.interval = setInterval(() => {
            this.remainingSeconds--;
            
            if (this.remainingSeconds <= 0) {
                this.timerFinished();
            } else {
                this.updateDisplay();
                this.updateProgress();
                
                // Adiciona classe de aviso quando restam menos de 10 segundos
                if (this.remainingSeconds <= 10) {
                    this.timerCard.classList.add('timer-warning');
                }
            }
        }, 1000);
        
        this.updateDisplay();
        this.updateProgress();
    }
    
    // Valida os inputs
    validateInput(input, min, max) {
        let value = parseInt(input.value) || 0;
        
        if (value < min) input.value = min;
        if (value > max) input.value = max;
        
        // Atualiza o display e progresso
        this.updateDisplay();
        this.updateProgress();
    }
    
    // Inicia o timer manual
    startTimer() {
        if (this.isRunning && !this.isPaused) return;
        
        if (!this.isRunning) {
            // Primeira vez iniciando
            this.totalSeconds = this.getTotalSeconds();
            this.remainingSeconds = this.totalSeconds;
            
            if (this.totalSeconds <= 0) {
                this.showNotification('Por favor, defina um tempo válido!', 'warning');
                return;
            }
        }
        
        this.isRunning = true;
        this.isPaused = false;
        
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        this.timerCard.classList.add('timer-running');
        this.timerCard.classList.remove('timer-warning');
        
        this.interval = setInterval(() => {
            this.remainingSeconds--;
            
            if (this.remainingSeconds <= 0) {
                this.timerFinished();
            } else {
                this.updateDisplay();
                this.updateProgress();
                
                // Adiciona classe de aviso quando restam menos de 10 segundos
                if (this.remainingSeconds <= 10) {
                    this.timerCard.classList.add('timer-warning');
                }
            }
        }, 1000);
        
        this.updateDisplay();
        this.updateProgress();
    }
    
    // Pausa o timer
    pauseTimer() {
        if (!this.isRunning || this.isPaused) return;
        
        this.isPaused = true;
        clearInterval(this.interval);
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        
        this.startBtn.innerHTML = '<i class="fas fa-play"></i> Continuar';
        
        this.timerCard.classList.remove('timer-running');
    }
    
    // Reseta o timer
    resetTimer() {
        this.isRunning = false;
        this.isPaused = false;
        
        clearInterval(this.interval);
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.startBtn.innerHTML = '<i class="fas fa-play"></i> Iniciar';
        
        this.timerCard.classList.remove('timer-running', 'timer-warning');
        
        // Se há uma data alvo, recalcula o tempo
        if (this.targetDate) {
            this.calculateTimeRemaining();
            this.updateManualInputs();
        }
        
        this.updateDisplay();
        this.updateProgress();
    }
    
    // Obtém o total de segundos dos inputs
    getTotalSeconds() {
        const years = parseInt(this.yearsInput.value) || 0;
        const months = parseInt(this.monthsInput.value) || 0;
        const days = parseInt(this.daysInput.value) || 0;
        const hours = parseInt(this.hoursInput.value) || 0;
        const minutes = parseInt(this.minutesInput.value) || 0;
        const seconds = parseInt(this.secondsInput.value) || 0;
        
        // Conversão aproximada (1 ano = 365.25 dias, 1 mês = 30.44 dias)
        const totalDays = years * 365.25 + months * 30.44 + days;
        const totalHours = totalDays * 24 + hours;
        const totalMinutes = totalHours * 60 + minutes;
        
        return Math.floor(totalMinutes * 60 + seconds);
    }
    
    // Atualiza o display do timer
    updateDisplay() {
        let seconds = this.isRunning ? this.remainingSeconds : this.getTotalSeconds();
        
        if (seconds < 0) seconds = 0;
        
        // Converte segundos para anos, meses, dias, etc.
        const years = Math.floor(seconds / (365.25 * 24 * 60 * 60));
        const months = Math.floor((seconds % (365.25 * 24 * 60 * 60)) / (30.44 * 24 * 60 * 60));
        const days = Math.floor((seconds % (30.44 * 24 * 60 * 60)) / (24 * 60 * 60));
        const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
        const minutes = Math.floor((seconds % (60 * 60)) / 60);
        const secs = seconds % 60;
        
        this.displayYears.textContent = years.toString().padStart(2, '0');
        this.displayMonths.textContent = months.toString().padStart(2, '0');
        this.displayDays.textContent = days.toString().padStart(2, '0');
        this.displayHours.textContent = hours.toString().padStart(2, '0');
        this.displayMinutes.textContent = minutes.toString().padStart(2, '0');
        this.displaySeconds.textContent = secs.toString().padStart(2, '0');
    }
    
    // Atualiza a barra de progresso
    updateProgress() {
        const total = this.totalSeconds || this.getTotalSeconds();
        const remaining = this.isRunning ? this.remainingSeconds : total;
        
        if (total <= 0) {
            this.progressFill.style.width = '100%';
            this.progressText.textContent = '100%';
            return;
        }
        
        const percentage = Math.max(0, Math.min(100, (remaining / total) * 100));
        this.progressFill.style.width = percentage + '%';
        this.progressText.textContent = Math.round(percentage) + '%';
    }
    
    // Timer finalizado
    timerFinished() {
        clearInterval(this.interval);
        this.isRunning = false;
        this.isPaused = false;
        this.remainingSeconds = 0;
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.startBtn.innerHTML = '<i class="fas fa-play"></i> Iniciar';
        
        this.timerCard.classList.remove('timer-running', 'timer-warning');
        
        this.updateDisplay();
        this.updateProgress();
        
        this.showNotification('Timer finalizado!', 'success');
        this.playNotificationSound();
        
        // Pisca o display
        this.blinkDisplay();
    }
    
    // Pisca o display quando finaliza
    blinkDisplay() {
        const display = document.querySelector('.timer-display');
        let blinkCount = 0;
        const maxBlinks = 6;
        
        const blink = setInterval(() => {
            display.style.opacity = display.style.opacity === '0.5' ? '1' : '0.5';
            blinkCount++;
            
            if (blinkCount >= maxBlinks) {
                clearInterval(blink);
                display.style.opacity = '1';
            }
        }, 300);
    }
    
    // Mostra notificação
    showNotification(message, type = 'success') {
        this.notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
            <span>${message}</span>
        `;
        
        this.notification.className = `notification ${type}`;
        this.notification.classList.remove('hidden');
        
        // Remove a notificação após 5 segundos
        setTimeout(() => {
            this.notification.classList.add('hidden');
        }, 5000);
    }
    
    // Toca som de notificação
    playNotificationSound() {
        try {
            // Cria um contexto de áudio simples
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
        } catch (error) {
            console.log('Áudio não suportado neste navegador');
        }
    }
    
    // Formata o tempo em formato legível
    formatTime(seconds) {
        const years = Math.floor(seconds / (365.25 * 24 * 60 * 60));
        const months = Math.floor((seconds % (365.25 * 24 * 60 * 60)) / (30.44 * 24 * 60 * 60));
        const days = Math.floor((seconds % (30.44 * 24 * 60 * 60)) / (24 * 60 * 60));
        const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
        const minutes = Math.floor((seconds % (60 * 60)) / 60);
        const secs = seconds % 60;
        
        let result = '';
        if (years > 0) result += `${years} ano${years > 1 ? 's' : ''} `;
        if (months > 0) result += `${months} mês${months > 1 ? 'es' : ''} `;
        if (days > 0) result += `${days} dia${days > 1 ? 's' : ''} `;
        if (hours > 0) result += `${hours}h `;
        if (minutes > 0) result += `${minutes}m `;
        if (secs > 0) result += `${secs}s`;
        
        return result.trim();
    }
}

// Inicializa o timer quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    const timer = new CountdownTimer();
    
    // Adiciona efeitos visuais extras
    addVisualEffects();
});

// Adiciona efeitos visuais extras
function addVisualEffects() {
    // Efeito de hover nos botões
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            button.style.transform = 'translateY(-2px) scale(1.02)';
        });
        
        button.addEventListener('mouseleave', () => {
            button.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Efeito de foco nos inputs
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', () => {
            input.parentElement.style.transform = 'scale(1)';
        });
    });
    
    // Animação de entrada para os elementos
    const elements = document.querySelectorAll('.calendar-section, .input-section, .timer-display, .progress-section, .features');
    elements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.style.transition = 'all 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 200 + (index * 100));
    });
}

// Adiciona suporte para atalhos de teclado
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        const startBtn = document.getElementById('startBtn');
        if (!startBtn.disabled) {
            startBtn.click();
        }
    }
    
    if (e.code === 'Escape') {
        const resetBtn = document.getElementById('resetBtn');
        resetBtn.click();
    }
    
    if (e.code === 'KeyD' && e.ctrlKey) {
        e.preventDefault();
        const setDateBtn = document.getElementById('setDateBtn');
        setDateBtn.click();
    }
});

// Adiciona suporte para PWA (Progressive Web App)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registrado: ', registration);
            })
            .catch(registrationError => {
                console.log('SW falhou: ', registrationError);
            });
    });
}

// Adiciona suporte para notificações do navegador
if ('Notification' in window) {
    Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
            console.log('Notificações permitidas');
        }
    });
}
