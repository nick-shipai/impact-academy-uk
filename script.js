document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'impactech_application';

    // DOM Elements
    const navbar = document.querySelector('.navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');
    const form = document.getElementById('applicationForm');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const submitBtn = document.getElementById('submitBtn');
    const saveBtn = document.getElementById('saveBtn');
    const savedStatus = document.getElementById('savedStatus');
    const loadSavedBtn = document.getElementById('loadSavedBtn');
    const earningsAmount = document.querySelector('.earnings-amount');

    // Fields
    const fields = ['fullName', 'phone', 'country', 'introduction'];

    // --- Navbar Scroll ---
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // --- Mobile Nav Toggle ---
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });

    // --- Animate Earnings Counter ---
    function animateEarnings() {
        if (!earningsAmount) return;
        const target = parseInt(earningsAmount.dataset.target);
        const duration = 2000;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            earningsAmount.textContent = '$' + current.toLocaleString();
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    // --- Animate Stats Counters ---
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.target);
            const duration = 2000;
            const start = performance.now();

            function update(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.round(eased * target);
                counter.textContent = current.toLocaleString();
                if (progress < 1) requestAnimationFrame(update);
            }
            requestAnimationFrame(update);
        });
    }

    // --- Intersection Observer for Animations ---
    const observerOptions = { threshold: 0.2 };
    const animatedSections = new Set();

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animatedSections.has(entry.target.id)) {
                animatedSections.add(entry.target.id);
                if (entry.target.id === 'earnings') {
                    animateEarnings();
                    animateCounters();
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
        sectionObserver.observe(section);
    });

    // Trigger hero earnings on load
    setTimeout(animateEarnings, 500);

    // --- Form Progress ---
    function updateProgress() {
        let filled = 0;
        fields.forEach(id => {
            const el = document.getElementById(id);
            if (el && el.value.trim() !== '') filled++;
        });
        const percent = Math.round((filled / fields.length) * 100);
        progressFill.style.width = percent + '%';
        progressText.textContent = percent + '% Complete';
    }

    // Initialize progress on load (fullName is pre-filled)
    updateProgress();

    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', updateProgress);
            el.addEventListener('change', updateProgress);
        }
    });

    // --- Validation ---
    function validateField(id) {
        const el = document.getElementById(id);
        if (!el) return true;
        const errorEl = document.getElementById(id + 'Error');
        const group = el.closest('.form-group');
        let valid = true;
        let msg = '';

        if (el.readOnly) {
            if (errorEl) errorEl.textContent = '';
            if (group) group.classList.remove('error');
            return true;
        }

        if (!el.value.trim()) {
            valid = false;
            msg = 'This field is required.';
        } else if (id === 'phone' && el.value.replace(/\D/g, '').length < 7) {
            valid = false;
            msg = 'Please enter a valid phone number.';
        } else if (id === 'introduction' && el.value.trim().length < 10) {
            valid = false;
            msg = 'Please write at least 10 characters.';
        }

        if (errorEl) errorEl.textContent = msg;
        if (group) group.classList.toggle('error', !valid);
        return valid;
    }

    function validateAll() {
        return fields.every(validateField);
    }

    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('blur', () => validateField(id));
            el.addEventListener('input', () => {
                const group = el.closest('.form-group');
                if (group && group.classList.contains('error')) {
                    validateField(id);
                }
            });
        }
    });

    // --- Get Form Data ---
    function getFormData() {
        const data = {};
        fields.forEach(id => {
            const el = document.getElementById(id);
            if (el) data[id] = el.value.trim();
        });
        data.submittedAt = new Date().toISOString();
        return data;
    }

    // --- Set Form Data ---
    function setFormData(data) {
        fields.forEach(id => {
            const el = document.getElementById(id);
            if (el && data[id] !== undefined) el.value = data[id];
        });
        updateProgress();
    }

    // --- LocalStorage ---
    function saveToStorage(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (e) {
            return false;
        }
    }

    function loadFromStorage() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function clearStorage() {
        localStorage.removeItem(STORAGE_KEY);
    }

    // --- Check Saved Application ---
    function checkSavedApplication() {
        const saved = loadFromStorage();
        if (saved) {
            savedStatus.classList.add('show');
        }
    }

    checkSavedApplication();

    // --- Load Saved Data ---
    loadSavedBtn.addEventListener('click', () => {
        const saved = loadFromStorage();
        if (saved) {
            setFormData(saved);
            savedStatus.classList.remove('show');
        }
    });

    // --- Save Progress ---
    saveBtn.addEventListener('click', () => {
        const data = getFormData();
        const hasData = fields.some(id => data[id] !== '');
        if (!hasData) {
            alert('No data to save. Please fill in some fields first.');
            return;
        }
        if (saveToStorage(data)) {
            alert('Progress saved successfully!');
        } else {
            alert('Failed to save. Please try again.');
        }
    });

    // --- Submit Form ---
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!validateAll()) {
            const firstError = form.querySelector('.form-group.error');
            if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        setTimeout(() => {
            const data = getFormData();
            saveToStorage(data);

            // Redirect to payment page
            window.location.href = 'payment.html';
        }, 1500);
    });

    // --- Scroll Animations ---
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.why-card, .stat-item, .earnings-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        fadeObserver.observe(el);
    });

    // --- Smooth Scroll for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

});
