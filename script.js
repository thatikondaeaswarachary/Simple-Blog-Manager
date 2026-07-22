document.addEventListener('DOMContentLoaded', () => {
    const blogGrid = document.querySelector('.blog-grid');
    const form = document.getElementById('addBlogForm');
    const formFeedback = document.getElementById('formFeedback');

    // 1. Fetch and render blogs on Home Page (index.html)
    if (blogGrid) {
        fetchBlogs();
    }

    async function fetchBlogs() {
        try {
            const response = await fetch('/api/blogs');
            if (!response.ok) {
                throw new Error(`Failed to fetch blogs: ${response.statusText}`);
            }
            const data = await response.json();
            
            if (data.success && data.data) {
                renderBlogCards(data.data);
            }
        } catch (error) {
            console.error('Error fetching blogs from API:', error);
            // Keep existing static cards if server fails to respond
        }
    }

    function renderBlogCards(blogs) {
        if (!blogGrid) return;
        
        if (blogs.length === 0) {
            blogGrid.innerHTML = '<p class="no-blogs">No blog posts available yet. Create one!</p>';
            return;
        }

        blogGrid.innerHTML = blogs.map(blog => `
            <article class="blog-card" data-id="${escapeHTML(blog.id)}">
                <span class="blog-category">${escapeHTML(blog.category)}</span>
                <h2 class="blog-title">${escapeHTML(blog.title)}</h2>
                <p class="blog-excerpt">${escapeHTML(blog.excerpt || blog.content)}</p>
                <div class="blog-footer">
                    <span>By ${escapeHTML(blog.author)}</span>
                    <span>${escapeHTML(blog.date || '')}</span>
                </div>
            </article>
        `).join('');
    }

    function escapeHTML(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // 2. Handle Add Blog Form Submission (add-blog.html)
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Clear previous errors
            clearErrors();
            formFeedback.className = 'form-feedback';
            formFeedback.innerText = '';
            
            const titleInput = document.getElementById('title');
            const categoryInput = document.getElementById('category');
            const authorInput = document.getElementById('author');
            const contentInput = document.getElementById('content');

            const title = titleInput.value.trim();
            const category = categoryInput.value.trim();
            const author = authorInput.value.trim();
            const content = contentInput.value.trim();

            let isValid = true;
            
            // Validate Title
            if (title.length < 5) {
                showError(titleInput, 'titleError', 'Title must be at least 5 characters long.');
                isValid = false;
            }
            
            // Validate Category
            if (category.length < 3) {
                showError(categoryInput, 'categoryError', 'Category must be at least 3 characters long.');
                isValid = false;
            }
            
            // Validate Author
            const authorRegex = /^[a-zA-Z\s]+$/;
            if (author.length < 3) {
                showError(authorInput, 'authorError', 'Author name must be at least 3 characters long.');
                isValid = false;
            } else if (!authorRegex.test(author)) {
                showError(authorInput, 'authorError', 'Author name can only contain letters and spaces.');
                isValid = false;
            }
            
            // Validate Content
            if (content.length < 20) {
                showError(contentInput, 'contentError', 'Blog content must be at least 20 characters long.');
                isValid = false;
            }
            
            if (!isValid) return;

            // Submit to POST /api/blogs endpoint
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerText = 'Publishing...';

            try {
                const response = await fetch('/api/blogs', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ title, category, author, content })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    formFeedback.innerText = 'Blog post submitted successfully! Redirecting...';
                    formFeedback.classList.add('success');
                    
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500);
                } else {
                    submitBtn.disabled = false;
                    submitBtn.innerText = 'Publish Post';
                    const errorMsg = result.errors ? result.errors.join(' ') : (result.message || 'Failed to submit post.');
                    formFeedback.innerText = errorMsg;
                    formFeedback.classList.add('error');
                }
            } catch (error) {
                console.error('API Error:', error);
                submitBtn.disabled = false;
                submitBtn.innerText = 'Publish Post';
                formFeedback.innerText = 'Network error or backend server unreachable. Please try again.';
                formFeedback.classList.add('error');
            }
        });
        
        // Add real-time validation clearance
        const inputs = form.querySelectorAll('.form-control');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                if (this.classList.contains('input-error')) {
                    this.classList.remove('input-error');
                    const errorId = this.id + 'Error';
                    const errEl = document.getElementById(errorId);
                    if (errEl) errEl.innerText = '';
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
