// ========================================
// CA Jothilingam - Website JavaScript
// Interactive Features & Animations
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    // Initialize all components
    initNavigation();
    initCalendar();
    initTimeSlots();
    initForm();
    initScrollEffects();
    initMobileMenu();
});

// ========== Navigation ==========
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    // Smooth scroll for nav links
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                const headerOffset = 80;
                const elementPosition = targetSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Update active nav link on scroll
    function updateActiveNav() {
        const scrollPosition = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav);
}

// ========== Mobile Menu ==========
function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.querySelector('.nav');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function () {
            nav.classList.toggle('active');
            this.querySelector('i').classList.toggle('fa-bars');
            this.querySelector('i').classList.toggle('fa-times');
        });
    }
}

// ========== Calendar ==========
function initCalendar() {
    const calendarDays = document.getElementById('calendarDays');
    const currentMonthEl = document.getElementById('currentMonth');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');

    if (!calendarDays) return;

    let currentDate = new Date();
    let selectedDate = null;

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    function renderCalendar(date) {
        const year = date.getFullYear();
        const month = date.getMonth();

        currentMonthEl.textContent = `${months[month]} ${year}`;

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startingDay = firstDay.getDay();
        const totalDays = lastDay.getDate();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        calendarDays.innerHTML = '';

        // Previous month days
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = startingDay - 1; i >= 0; i--) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day other-month disabled';
            dayEl.textContent = prevMonthLastDay - i;
            calendarDays.appendChild(dayEl);
        }

        // Current month days
        for (let day = 1; day <= totalDays; day++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.textContent = day;

            const dayDate = new Date(year, month, day);
            dayDate.setHours(0, 0, 0, 0);

            // Mark today
            if (dayDate.getTime() === today.getTime()) {
                dayEl.classList.add('today');
            }

            // Disable past dates and Sundays
            if (dayDate < today || dayDate.getDay() === 0) {
                dayEl.classList.add('disabled');
            } else {
                dayEl.addEventListener('click', function () {
                    document.querySelectorAll('.calendar-day.selected').forEach(el => {
                        el.classList.remove('selected');
                    });
                    this.classList.add('selected');
                    selectedDate = dayDate;
                });
            }

            // Mark selected date
            if (selectedDate && dayDate.getTime() === selectedDate.getTime()) {
                dayEl.classList.add('selected');
            }

            calendarDays.appendChild(dayEl);
        }

        // Next month days
        const remainingDays = 42 - (startingDay + totalDays);
        for (let day = 1; day <= remainingDays; day++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day other-month disabled';
            dayEl.textContent = day;
            calendarDays.appendChild(dayEl);
        }
    }

    prevMonthBtn.addEventListener('click', function () {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar(currentDate);
    });

    nextMonthBtn.addEventListener('click', function () {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar(currentDate);
    });

    renderCalendar(currentDate);
}

// ========== Time Slots ==========
function initTimeSlots() {
    const timeSlots = document.querySelectorAll('.time-slot:not(.booked)');
    let selectedSlot = null;

    timeSlots.forEach(slot => {
        slot.addEventListener('click', function () {
            if (this.classList.contains('booked')) return;

            timeSlots.forEach(s => s.classList.remove('selected'));
            this.classList.add('selected');
            selectedSlot = this.dataset.time;
        });
    });
}

// ========== Contact Form ==========
function initForm() {
    const form = document.getElementById('consultationForm');

    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Get selected date and time
        const selectedDate = document.querySelector('.calendar-day.selected');
        const selectedTime = document.querySelector('.time-slot.selected');

        if (!selectedDate) {
            showNotification('Please select a date for your consultation.', 'warning');
            return;
        }

        if (!selectedTime) {
            showNotification('Please select a time slot for your consultation.', 'warning');
            return;
        }

        // Construct WhatsApp message
        const message = `Hello! I would like to book a consultation.
        
Name: ${data.fullName}
Phone: ${data.phone}
Email: ${data.email || 'Not provided'}
Service: ${data.service}
Preferred Date: ${selectedDate.textContent}
Preferred Time: ${selectedTime.textContent}
Notes: ${data.message || 'None'}`;

        // Open WhatsApp with pre-filled message
        const whatsappUrl = `https://wa.me/919710156789?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');

        showNotification('Redirecting to WhatsApp to complete your booking...', 'success');

        // Reset form
        form.reset();
        document.querySelectorAll('.calendar-day.selected').forEach(el => el.classList.remove('selected'));
        document.querySelectorAll('.time-slot.selected').forEach(el => el.classList.remove('selected'));
    });
}

// ========== Notification System ==========
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    // Add styles dynamically
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 0.75rem;
    `;

    document.body.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add notification animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }
`;
document.head.appendChild(style);

// ========== Scroll Effects ==========
function initScrollEffects() {
    const header = document.querySelector('.header');

    // Header shadow on scroll
    window.addEventListener('scroll', function () {
        if (window.scrollY > 10) {
            header.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
        }
    });

    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animateElements = document.querySelectorAll('.service-card, .vm-card, .process-step, .testimonial-card, .contact-card');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Add animate-in styles
const animateStyle = document.createElement('style');
animateStyle.textContent = `
    .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(animateStyle);

// ========== Smooth Scroll for All Anchor Links ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        e.preventDefault();
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
            const headerOffset = 80;
            const elementPosition = targetElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});
