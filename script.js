document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('addBlogForm');
    const formFeedback = document.getElementById('formFeedback');

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Clear previous errors
            clearErrors();
            formFeedback.className = 'form-feedback';
            formFeedback.innerText = '';
            
            let isValid = true;
            
            // Validate Title
            const title = document.getElementById('title');
            if (title.value.trim().length < 5) {
                showError(title, 'titleError', 'Title must be at least 5 characters long.');
                isValid = false;
            }
            
            // Validate Category
            const category = document.getElementById('category');
            if (category.value.trim().length < 3) {
                showError(category, 'categoryError', 'Category must be at least 3 characters long.');
                isValid = false;
            }
            
            // Validate Author
            const author = document.getElementById('author');
            const authorRegex = /^[a-zA-Z\s]+$/;
            if (author.value.trim().length < 3) {
                showError(author, 'authorError', 'Author name must be at least 3 characters long.');
                isValid = false;
            } else if (!authorRegex.test(author.value.trim())) {
                showError(author, 'authorError', 'Author name can only contain letters and spaces.');
                isValid = false;
            }
            
            // Validate Content
            const content = document.getElementById('content');
            if (content.value.trim().length < 20) {
                showError(content, 'contentError', 'Blog content must be at least 20 characters long.');
                isValid = false;
            }
            
            // If all valid
            if (isValid) {
                formFeedback.innerText = 'Blog post submitted successfully! Redirecting...';
                formFeedback.classList.add('success');
                
                // Disable submit button to prevent double submission
                const submitBtn = form.querySelector('button[type="submit"]');
                submitBtn.disabled = true;
                submitBtn.innerText = 'Publishing...';
                
                // Redirect after a short delay
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }
        });
        
        // Add real-time validation clearance
        const inputs = form.querySelectorAll('.form-control');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                if (this.classList.contains('input-error')) {
                    this.classList.remove('input-error');
                    const errorId = this.id + 'Error';
                    document.getElementById(errorId).innerText = '';
                }
            });
        });
    }
    
    function showError(inputElement, errorElementId, message) {
        inputElement.classList.add('input-error');
        const errorElement = document.getElementById(errorElementId);
        if (errorElement) {
            errorElement.innerText = message;
        }
    }
    
    function clearErrors() {
        const errorMessages = document.querySelectorAll('.error-message');
        errorMessages.forEach(el => el.innerText = '');
        
        const errorInputs = document.querySelectorAll('.input-error');
        errorInputs.forEach(el => el.classList.remove('input-error'));
    }
});
