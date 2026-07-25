/**
 * ============================================================
 * HP_ART — Contact Form
 * Author: Hirusha Praveen
 * Description: Form validation, submission (Netlify Forms /
 * Formspree / mailto fallback), success/error handling,
 * and real-time validation feedback.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const form = document.getElementById('contactForm');
    const nameInput = document.getElementById('formName');
    const emailInput = document.getElementById('formEmail');
    const projectInput = document.getElementById('formProject');
    const messageInput = document.getElementById('formMessage');
    const submitBtn = document.getElementById('submitBtn');
    const responseEl = document.getElementById('formResponse');
    const responseMessage = document.getElementById('responseMessage');

    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const projectError = document.getElementById('projectError');
    const messageError = document.getElementById('messageError');

    // ============================================================
    // STATE
    // ============================================================
    let isSubmitting = false;
    let validationTimeout = null;

    // ============================================================
    // VALIDATION FUNCTIONS
    // ============================================================

    /**
     * Validate a single field
     * @param {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement} input - The input element
     * @param {HTMLElement} errorEl - The error message element
     * @param {Function} validator - Validation function
     * @returns {boolean} True if valid
     */
    function validateField(input, errorEl, validator) {
        const result = validator(input.value);
        const isValid = result.valid;

        input.classList.remove('form-group__input--error', 'form-group__input--success');

        if (isValid) {
            input.classList.add('form-group__input--success');
            errorEl.textContent = '';
            input.removeAttribute('aria-invalid');
        } else {
            input.classList.add('form-group__input--error');
            errorEl.textContent = result.message;
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', errorEl.id);
        }

        return isValid;
    }

    /**
     * Validate name
     * @param {string} value - Input value
     * @returns {Object} { valid: boolean, message: string }
     */
    function validateName(value) {
        const trimmed = value.trim();
        if (!trimmed) {
            return { valid: false, message: 'Please enter your full name.' };
        }
        if (trimmed.length < 2) {
            return { valid: false, message: 'Name must be at least 2 characters.' };
        }
        if (trimmed.length > 100) {
            return { valid: false, message: 'Name must be less than 100 characters.' };
        }
        return { valid: true, message: '' };
    }

    /**
     * Validate email
     * @param {string} value - Input value
     * @returns {Object} { valid: boolean, message: string }
     */
    function validateEmail(value) {
        const trimmed = value.trim();
        if (!trimmed) {
            return { valid: false, message: 'Please enter your email address.' };
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmed)) {
            return { valid: false, message: 'Please enter a valid email address (e.g., name@example.com).' };
        }
        if (trimmed.length > 254) {
            return { valid: false, message: 'Email address is too long.' };
        }
        return { valid: true, message: '' };
    }

    /**
     * Validate project type
     * @param {string} value - Select value
     * @returns {Object} { valid: boolean, message: string }
     */
    function validateProject(value) {
        if (!value) {
            return { valid: false, message: 'Please select a project type.' };
        }
        return { valid: true, message: '' };
    }

    /**
     * Validate message
     * @param {string} value - Textarea value
     * @returns {Object} { valid: boolean, message: string }
     */
    function validateMessage(value) {
        const trimmed = value.trim();
        if (!trimmed) {
            return { valid: false, message: 'Please enter your message.' };
        }
        if (trimmed.length < 10) {
            return { valid: false, message: 'Message must be at least 10 characters.' };
        }
        if (trimmed.length > 5000) {
            return { valid: false, message: 'Message must be less than 5000 characters.' };
        }
        return { valid: true, message: '' };
    }

    /**
     * Validate the entire form
     * @returns {boolean} True if the entire form is valid
     */
    function validateForm() {
        const isNameValid = validateField(nameInput, nameError, validateName);
        const isEmailValid = validateField(emailInput, emailError, validateEmail);
        const isProjectValid = validateField(projectInput, projectError, validateProject);
        const isMessageValid = validateField(messageInput, messageError, validateMessage);

        return isNameValid && isEmailValid && isProjectValid && isMessageValid;
    }

    // ============================================================
    // REAL-TIME VALIDATION
    // ============================================================

    /**
     * Set up real-time validation on blur and input
     */
    function setupRealtimeValidation() {
        // Name
        nameInput.addEventListener('blur', function() {
            validateField(this, nameError, validateName);
        });
        nameInput.addEventListener('input', function() {
            if (this.classList.contains('form-group__input--error') ||
                this.classList.contains('form-group__input--success')) {
                validateField(this, nameError, validateName);
            }
        });

        // Email
        emailInput.addEventListener('blur', function() {
            validateField(this, emailError, validateEmail);
        });
        emailInput.addEventListener('input', function() {
            if (this.classList.contains('form-group__input--error') ||
                this.classList.contains('form-group__input--success')) {
                validateField(this, emailError, validateEmail);
            }
        });

        // Project
        projectInput.addEventListener('change', function() {
            validateField(this, projectError, validateProject);
        });

        // Message
        messageInput.addEventListener('blur', function() {
            validateField(this, messageError, validateMessage);
        });
        messageInput.addEventListener('input', function() {
            if (this.classList.contains('form-group__input--error') ||
                this.classList.contains('form-group__input--success')) {
                validateField(this, messageError, validateMessage);
            }
        });
    }

    // ============================================================
    // FORM SUBMISSION
    // ============================================================

    /**
     * Show response message
     * @param {string} message - The message to display
     * @param {string} type - 'success' or 'error'
     */
    function showResponse(message, type) {
        if (!responseEl || !responseMessage) return;

        responseEl.className = 'form-response form-response--' + type;
        responseMessage.textContent = message;
        responseEl.style.display = 'block';

        // Announce to screen readers
        responseEl.setAttribute('role', 'status');
        responseEl.setAttribute('aria-live', 'polite');

        // Scroll to response
        responseEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Auto-hide after 8 seconds
        clearTimeout(window.responseTimeout);
        window.responseTimeout = setTimeout(function() {
            responseEl.style.display = 'none';
            responseEl.className = 'form-response';
        }, 8000);
    }

    /**
     * Hide response message
     */
    function hideResponse() {
        if (responseEl) {
            responseEl.style.display = 'none';
            responseEl.className = 'form-response';
        }
        clearTimeout(window.responseTimeout);
    }

    /**
     * Reset the form to its initial state
     */
    function resetForm() {
        form.reset();
        // Clear success/error states
        document.querySelectorAll('.form-group__input--success, .form-group__input--error').forEach(function(el) {
            el.classList.remove('form-group__input--success', 'form-group__input--error');
            el.removeAttribute('aria-invalid');
            el.removeAttribute('aria-describedby');
        });
        // Clear error messages
        [nameError, emailError, projectError, messageError].forEach(function(el) {
            if (el) el.textContent = '';
        });
        hideResponse();
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-regular fa-paper-plane" aria-hidden="true"></i> Send Message';
        isSubmitting = false;
    }

    /**
     * Submit the form
     * @param {Event} event - Submit event
     */
    function handleSubmit(event) {
        event.preventDefault();

        // Validate form
        if (!validateForm()) {
            // Focus the first error
            const firstError = [
                { valid: nameInput.classList.contains('form-group__input--success'), el: nameInput },
                { valid: emailInput.classList.contains('form-group__input--success'), el: emailInput },
                { valid: projectInput.classList.contains('form-group__input--success'), el: projectInput },
                { valid: messageInput.classList.contains('form-group__input--success'), el: messageInput }
            ].find(function(f) { return !f.valid; });

            if (firstError) {
                firstError.el.focus();
            }

            showResponse('Please fix the errors above and try again.', 'error');
            return;
        }

        // Prevent duplicate submissions
        if (isSubmitting) return;
        isSubmitting = true;

        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-regular fa-spinner fa-spin" aria-hidden="true"></i> Sending...';

        // Check if using Netlify Forms
        const isNetlify = form.hasAttribute('data-netlify');

        if (isNetlify) {
            // Let Netlify Forms handle it natively
            form.submit();
            // Reset button state after submission (Netlify will redirect)
            setTimeout(function() {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-regular fa-paper-plane" aria-hidden="true"></i> Send Message';
                isSubmitting = false;
            }, 2000);
            return;
        }

        // Check if using Formspree
        const formAction = form.getAttribute('action');
        if (formAction && formAction.includes('formspree.io')) {
            // Use fetch to submit to Formspree
            const formData = new FormData(form);

            fetch(formAction, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(function(response) {
                if (response.ok) {
                    showResponse('✅ Your message has been sent! I\'ll respond within 6 hours.', 'success');
                    resetForm();
                } else {
                    return response.json().then(function(data) {
                        throw new Error(data.error || 'Something went wrong.');
                    });
                }
            })
            .catch(function(error) {
                console.error('Form submission error:', error);
                showResponse('❌ Oops! Something went wrong. Please try again or email me directly.', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-regular fa-paper-plane" aria-hidden="true"></i> Send Message';
                isSubmitting = false;
            });
            return;
        }

        // Fallback: mailto
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const project = projectInput.options[projectInput.selectedIndex]?.text || 'Not specified';
        const message = messageInput.value.trim();

        const subject = encodeURIComponent('Portfolio Inquiry from ' + name);
        const body = encodeURIComponent(
            'Name: ' + name + '\n' +
            'Email: ' + email + '\n' +
            'Project Type: ' + project + '\n\n' +
            'Message:\n' + message + '\n\n' +
            '---\n' +
            'Sent from HP_ART Portfolio Website'
        );

        // Open mail client
        window.location.href = 'mailto:hirushaoffice@gmail.com?subject=' + subject + '&body=' + body;

        // Show success message
        showResponse('✅ Your message has been sent! I\'ll respond within 6 hours.', 'success');
        resetForm();
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-regular fa-paper-plane" aria-hidden="true"></i> Send Message';
        isSubmitting = false;
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Contact = {

        /**
         * Initialize the contact form
         */
        init: function() {
            if (!form) {
                console.warn('⚠️ Contact: No form found.');
                return;
            }

            // Set up real-time validation
            setupRealtimeValidation();

            // Submit handler
            form.addEventListener('submit', handleSubmit);

            // Reset handler (optional)
            const resetBtn = form.querySelector('[type="reset"]');
            if (resetBtn) {
                resetBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    resetForm();
                });
            }

            console.log('✅ Contact form initialized.');
        },

        /**
         * Validate the form programmatically
         * @returns {boolean} True if valid
         */
        validate: function() {
            return validateForm();
        },

        /**
         * Submit the form programmatically
         */
        submit: function() {
            if (form) {
                form.dispatchEvent(new Event('submit'));
            }
        },

        /**
         * Reset the form
         */
        reset: function() {
            resetForm();
        },

        /**
         * Show a response message
         * @param {string} message - The message
         * @param {string} type - 'success' or 'error'
         */
        showResponse: function(message, type) {
            showResponse(message, type);
        },

        /**
         * Hide the response message
         */
        hideResponse: function() {
            hideResponse();
        },

        /**
         * Destroy the contact form (cleanup)
         */
        destroy: function() {
            if (form) {
                form.removeEventListener('submit', handleSubmit);
            }
            // Remove real-time validation listeners
            nameInput.removeEventListener('blur', validateField);
            nameInput.removeEventListener('input', validateField);
            emailInput.removeEventListener('blur', validateField);
            emailInput.removeEventListener('input', validateField);
            projectInput.removeEventListener('change', validateField);
            messageInput.removeEventListener('blur', validateField);
            messageInput.removeEventListener('input', validateField);

            clearTimeout(window.responseTimeout);

            console.log('🔄 Contact form destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Contact = Contact;

})(window);