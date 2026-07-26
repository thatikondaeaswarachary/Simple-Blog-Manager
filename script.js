document.addEventListener('DOMContentLoaded', () => {
    const blogGrid = document.getElementById('blogGrid');
    const form = document.getElementById('addBlogForm');
    const editForm = document.getElementById('editBlogForm');
    const formFeedback = document.getElementById('formFeedback');
    const searchInput = document.getElementById('searchInput');
    const categoryFiltersContainer = document.getElementById('categoryFilters');
    
    // Blog Reader Modal elements
    const blogModal = document.getElementById('blogModal');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalBody = document.getElementById('modalBody');

    // Blog Edit Modal elements
    const editModal = document.getElementById('editModal');
    const editModalBackdrop = document.getElementById('editModalBackdrop');
    const editModalCloseBtn = document.getElementById('editModalCloseBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const modalEditForm = document.getElementById('modalEditForm');
    const modalEditFeedback = document.getElementById('modalEditFeedback');

    // Blog Delete Modal elements
    const deleteModal = document.getElementById('deleteModal');
    const deleteModalBackdrop = document.getElementById('deleteModalBackdrop');
    const deleteModalCloseBtn = document.getElementById('deleteModalCloseBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const deleteBlogTitle = document.getElementById('deleteBlogTitle');

    let allBlogs = [];
    let selectedCategory = 'all';
    let searchQuery = '';
    let pendingDeleteId = null;

    // 1. Home Page Initialization (index.html)
    if (blogGrid) {
        initHomePage();
    }

    async function initHomePage() {
        setupEventListeners();
        await fetchBlogs();
    }

    function setupEventListeners() {
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.toLowerCase().trim();
                applyFilters();
            });
        }

        if (categoryFiltersContainer) {
            categoryFiltersContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.category-pill');
                if (!btn) return;
                
                document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                
                selectedCategory = btn.dataset.category || 'all';
                applyFilters();
            });
        }

        // Reader Modal close listeners
        if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
        if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

        // Edit Modal close listeners
        if (editModalCloseBtn) editModalCloseBtn.addEventListener('click', closeEditModal);
        if (editModalBackdrop) editModalBackdrop.addEventListener('click', closeEditModal);
        if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeEditModal);

        // Delete Modal close listeners
        if (deleteModalCloseBtn) deleteModalCloseBtn.addEventListener('click', closeDeleteModal);
        if (deleteModalBackdrop) deleteModalBackdrop.addEventListener('click', closeDeleteModal);
        if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', closeDeleteModal);
        if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', handleBlogDelete);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (deleteModal && deleteModal.classList.contains('active')) {
                    closeDeleteModal();
                } else if (editModal && editModal.classList.contains('active')) {
                    closeEditModal();
                } else if (blogModal && blogModal.classList.contains('active')) {
                    closeModal();
                }
            }
        });

        // Delegate click events on blogGrid
        if (blogGrid) {
            blogGrid.addEventListener('click', (e) => {
                const retryBtn = e.target.closest('.retry-btn');
                if (retryBtn) {
                    fetchBlogs();
                    return;
                }

                // Handle edit button click on card
                const editBtn = e.target.closest('.edit-blog-btn');
                if (editBtn) {
                    e.stopPropagation();
                    const blogId = editBtn.dataset.id;
                    if (blogId) {
                        openEditModal(blogId);
                    }
                    return;
                }

                // Handle delete button click on card
                const deleteBtn = e.target.closest('.delete-blog-btn');
                if (deleteBtn) {
                    e.stopPropagation();
                    const blogId = deleteBtn.dataset.id;
                    if (blogId) {
                        openDeleteModal(blogId);
                    }
                    return;
                }

                // Handle card click to open reader modal
                const card = e.target.closest('.blog-card:not(.loading-skeleton)');
                if (card) {
                    const blogId = card.dataset.id;
                    if (blogId) {
                        openBlogModal(blogId);
                    }
                }
            });
        }

        // Delegate click event in reader modal body for edit & delete buttons
        if (modalBody) {
            modalBody.addEventListener('click', (e) => {
                const modalEditBtn = e.target.closest('.modal-edit-btn');
                if (modalEditBtn) {
                    const blogId = modalEditBtn.dataset.id;
                    closeModal();
                    openEditModal(blogId);
                    return;
                }

                const modalDeleteBtn = e.target.closest('.modal-delete-btn');
                if (modalDeleteBtn) {
                    const blogId = modalDeleteBtn.dataset.id;
                    openDeleteModal(blogId);
                }
            });
        }

        // Modal Edit Form submission handler
        if (modalEditForm) {
            modalEditForm.addEventListener('submit', handleModalEditSubmit);
        }
    }

    async function fetchBlogs() {
        showSkeletonLoaders();
        try {
            const response = await fetch('/api/blogs');
            if (!response.ok) {
                throw new Error(`Failed to fetch blogs: ${response.statusText}`);
            }
            const data = await response.json();
            
            if (data.success && Array.isArray(data.data)) {
                allBlogs = data.data;
                renderCategoryPills(allBlogs);
                applyFilters();
            } else {
                showErrorState('Failed to load blog posts. Invalid response structure from server.');
            }
        } catch (error) {
            console.error('Error fetching blogs from API:', error);
            showErrorState('Unable to load blogs right now. Make sure the server is running.');
        }
    }

    function renderCategoryPills(blogs) {
        if (!categoryFiltersContainer) return;
        
        const categories = Array.from(new Set(blogs.map(b => b.category).filter(Boolean)));
        
        let pillsHTML = `<button class="category-pill ${selectedCategory === 'all' ? 'active' : ''}" data-category="all">All (${blogs.length})</button>`;
        
        categories.forEach(cat => {
            const count = blogs.filter(b => b.category.toLowerCase() === cat.toLowerCase()).length;
            pillsHTML += `<button class="category-pill ${selectedCategory.toLowerCase() === cat.toLowerCase() ? 'active' : ''}" data-category="${escapeHTML(cat)}">${escapeHTML(cat)} (${count})</button>`;
        });

        categoryFiltersContainer.innerHTML = pillsHTML;
    }

    function applyFilters() {
        if (!allBlogs) return;

        let filtered = allBlogs.filter(blog => {
            const matchesCategory = selectedCategory === 'all' || 
                (blog.category && blog.category.toLowerCase() === selectedCategory.toLowerCase());
            
            const matchesSearch = !searchQuery || 
                (blog.title && blog.title.toLowerCase().includes(searchQuery)) ||
                (blog.author && blog.author.toLowerCase().includes(searchQuery)) ||
                (blog.category && blog.category.toLowerCase().includes(searchQuery)) ||
                (blog.content && blog.content.toLowerCase().includes(searchQuery));
            
            return matchesCategory && matchesSearch;
        });

        renderBlogCards(filtered);
    }

    function renderBlogCards(blogs) {
        if (!blogGrid) return;
        
        if (blogs.length === 0) {
            if (searchQuery || selectedCategory !== 'all') {
                blogGrid.innerHTML = `
                    <div class="no-blogs-container">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="empty-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
                        <h3 class="no-blogs-title">No matching blogs found</h3>
                        <p class="no-blogs-subtitle">Try adjusting your search query or category filter.</p>
                    </div>
                `;
            } else {
                blogGrid.innerHTML = `
                    <div class="no-blogs-container">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="empty-icon"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                        <h3 class="no-blogs-title">No blog posts available yet</h3>
                        <p class="no-blogs-subtitle">Be the first to share a story with the community.</p>
                        <a href="add-blog.html" class="btn btn-inline">Create Blog Post</a>
                    </div>
                `;
            }
            return;
        }

        blogGrid.innerHTML = blogs.map(blog => `
            <article class="blog-card" data-id="${escapeHTML(blog.id)}" role="button" tabindex="0" aria-label="Read article: ${escapeHTML(blog.title)}">
                <div>
                    <div class="blog-card-header">
                        <span class="blog-category">${escapeHTML(blog.category)}</span>
                        <div class="card-actions-group">
                            <button class="edit-blog-btn" data-id="${escapeHTML(blog.id)}" title="Edit Blog Post" aria-label="Edit Blog Post">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                Edit
                            </button>
                            <button class="delete-blog-btn" data-id="${escapeHTML(blog.id)}" title="Delete Blog Post" aria-label="Delete Blog Post">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                Delete
                            </button>
                        </div>
                    </div>
                    <h2 class="blog-title">${escapeHTML(blog.title)}</h2>
                    <p class="blog-excerpt">${escapeHTML(blog.excerpt || blog.content)}</p>
                </div>
                <div class="blog-footer">
                    <span class="author-tag">
                        <span class="author-avatar">${escapeHTML(getInitials(blog.author))}</span>
                        ${escapeHTML(blog.author)}
                    </span>
                    <span class="blog-date">${escapeHTML(blog.date || '')}</span>
                </div>
            </article>
        `).join('');
    }

    async function openBlogModal(blogId) {
        if (!blogModal || !modalBody) return;

        let blog = allBlogs.find(b => b.id === blogId);
        
        modalBody.innerHTML = `
            <div class="modal-loading">
                <div class="spinner"></div>
                <p>Loading post...</p>
            </div>
        `;
        blogModal.classList.add('active');
        blogModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        try {
            if (!blog) {
                const response = await fetch(`/api/blogs/${blogId}`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.success) blog = data.data;
                }
            }

            if (!blog) {
                modalBody.innerHTML = `
                    <div class="modal-error">
                        <h2>Post Not Found</h2>
                        <p>The requested blog post could not be loaded.</p>
                    </div>
                `;
                return;
            }

            const formattedContent = escapeHTML(blog.content)
                .split('\n\n')
                .map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`)
                .join('');

            modalBody.innerHTML = `
                <div class="modal-header-content">
                    <div class="modal-header-actions">
                        <span class="blog-category">${escapeHTML(blog.category)}</span>
                        <div class="card-actions-group">
                            <button class="btn btn-secondary btn-sm modal-edit-btn" data-id="${escapeHTML(blog.id)}">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                Edit Article
                            </button>
                            <button class="delete-blog-btn modal-delete-btn" data-id="${escapeHTML(blog.id)}">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                Delete
                            </button>
                        </div>
                    </div>
                    <h1 class="modal-title" id="modalTitle">${escapeHTML(blog.title)}</h1>
                    <div class="modal-meta">
                        <div class="author-info">
                            <span class="author-avatar-lg">${escapeHTML(getInitials(blog.author))}</span>
                            <div>
                                <span class="author-name">${escapeHTML(blog.author)}</span>
                                <span class="post-date">${escapeHTML(blog.date || '')}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-article-body">
                    ${formattedContent}
                </div>
            `;
        } catch (error) {
            console.error('Error opening blog modal:', error);
            modalBody.innerHTML = `
                <div class="modal-error">
                    <h2>Error</h2>
                    <p>Failed to load article details.</p>
                </div>
            `;
        }
    }

    function closeModal() {
        if (!blogModal) return;
        blogModal.classList.remove('active');
        blogModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    // Modal Delete Functions
    function openDeleteModal(blogId) {
        if (!deleteModal) {
            if (confirm("Are you sure you want to delete this blog post?")) {
                pendingDeleteId = blogId;
                handleBlogDelete();
            }
            return;
        }

        const blog = allBlogs.find(b => b.id === blogId);
        pendingDeleteId = blogId;

        if (deleteBlogTitle) {
            deleteBlogTitle.innerText = blog ? blog.title : 'this article';
        }

        deleteModal.classList.add('active');
        deleteModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeDeleteModal() {
        if (!deleteModal) return;
        deleteModal.classList.remove('active');
        deleteModal.setAttribute('aria-hidden', 'true');
        pendingDeleteId = null;
        if (!blogModal || !blogModal.classList.contains('active')) {
            document.body.style.overflow = '';
        }
    }

    async function handleBlogDelete() {
        if (!pendingDeleteId) return;

        const targetId = pendingDeleteId;
        if (confirmDeleteBtn) {
            confirmDeleteBtn.disabled = true;
            confirmDeleteBtn.innerText = 'Deleting...';
        }

        try {
            const response = await fetch(`/api/blogs/${targetId}`, {
                method: 'DELETE'
            });
            const result = await response.json();

            if (response.ok && result.success) {
                allBlogs = allBlogs.filter(b => b.id !== targetId);

                showToast('Blog post deleted successfully!', 'success');

                renderCategoryPills(allBlogs);
                applyFilters();

                if (blogModal && blogModal.classList.contains('active')) {
                    closeModal();
                }
                closeDeleteModal();
            } else {
                showToast(result.message || 'Failed to delete blog post.', 'error');
            }
        } catch (error) {
            console.error('API Delete Error:', error);
            showToast('Network error or server unreachable.', 'error');
        } finally {
            if (confirmDeleteBtn) {
                confirmDeleteBtn.disabled = false;
                confirmDeleteBtn.innerText = 'Delete Post';
            }
        }
    }

    // Modal Edit Functions
    function openEditModal(blogId) {
        if (!editModal) {
            // Redirect to edit-blog.html if edit modal is absent
            window.location.href = `edit-blog.html?id=${blogId}`;
            return;
        }

        const blog = allBlogs.find(b => b.id === blogId);
        if (!blog) return;

        document.getElementById('modalEditId').value = blog.id;
        document.getElementById('modalEditTitle').value = blog.title;
        document.getElementById('modalEditCategory').value = blog.category;
        document.getElementById('modalEditAuthor').value = blog.author;
        document.getElementById('modalEditContent').value = blog.content;

        clearModalEditErrors();
        modalEditFeedback.className = 'form-feedback';
        modalEditFeedback.innerText = '';

        editModal.classList.add('active');
        editModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeEditModal() {
        if (!editModal) return;
        editModal.classList.remove('active');
        editModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    async function handleModalEditSubmit(e) {
        e.preventDefault();
        clearModalEditErrors();
        modalEditFeedback.className = 'form-feedback';
        modalEditFeedback.innerText = '';

        const blogId = document.getElementById('modalEditId').value;
        const titleInput = document.getElementById('modalEditTitle');
        const categoryInput = document.getElementById('modalEditCategory');
        const authorInput = document.getElementById('modalEditAuthor');
        const contentInput = document.getElementById('modalEditContent');

        const title = titleInput.value.trim();
        const category = categoryInput.value.trim();
        const author = authorInput.value.trim();
        const content = contentInput.value.trim();

        let isValid = true;

        if (title.length < 5) {
            showError(titleInput, 'modalEditTitleError', 'Title must be at least 5 characters long.');
            isValid = false;
        }
        if (category.length < 3) {
            showError(categoryInput, 'modalEditCategoryError', 'Category must be at least 3 characters long.');
            isValid = false;
        }
        const authorRegex = /^[a-zA-Z\s]+$/;
        if (author.length < 3) {
            showError(authorInput, 'modalEditAuthorError', 'Author name must be at least 3 characters long.');
            isValid = false;
        } else if (!authorRegex.test(author)) {
            showError(authorInput, 'modalEditAuthorError', 'Author name can only contain letters and spaces.');
            isValid = false;
        }
        if (content.length < 20) {
            showError(contentInput, 'modalEditContentError', 'Blog content must be at least 20 characters long.');
            isValid = false;
        }

        if (!isValid) return;

        const submitBtn = modalEditForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerText = 'Saving Changes...';

        try {
            const response = await fetch(`/api/blogs/${blogId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, category, author, content })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                modalEditFeedback.innerText = 'Blog post updated successfully!';
                modalEditFeedback.classList.add('success');

                // Update local data store
                const index = allBlogs.findIndex(b => b.id === blogId);
                if (index !== -1) {
                    allBlogs[index] = result.data;
                }

                renderCategoryPills(allBlogs);
                applyFilters();

                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerText = 'Save Changes';
                    closeEditModal();
                }, 1000);
            } else {
                submitBtn.disabled = false;
                submitBtn.innerText = 'Save Changes';
                const errorMsg = result.errors ? result.errors.join(' ') : (result.message || 'Failed to update blog post.');
                modalEditFeedback.innerText = errorMsg;
                modalEditFeedback.classList.add('error');
            }
        } catch (error) {
            console.error('API Edit Error:', error);
            submitBtn.disabled = false;
            submitBtn.innerText = 'Save Changes';
            modalEditFeedback.innerText = 'Network error or backend unreachable.';
            modalEditFeedback.classList.add('error');
        }
    }

    function clearModalEditErrors() {
        const errorMessages = modalEditForm.querySelectorAll('.error-message');
        errorMessages.forEach(el => el.innerText = '');
        
        const errorInputs = modalEditForm.querySelectorAll('.input-error');
        errorInputs.forEach(el => el.classList.remove('input-error'));
    }

    function showSkeletonLoaders() {
        if (!blogGrid) return;
        blogGrid.innerHTML = Array(3).fill(0).map(() => `
            <div class="blog-card loading-skeleton">
                <div class="skeleton-pill"></div>
                <div class="skeleton-title"></div>
                <div class="skeleton-text"></div>
                <div class="skeleton-footer"></div>
            </div>
        `).join('');
    }

    function showErrorState(message) {
        if (!blogGrid) return;
        blogGrid.innerHTML = `
            <div class="error-state-container">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                <h3 class="error-title">Unable to display blogs</h3>
                <p class="error-message-text">${escapeHTML(message)}</p>
                <button class="btn btn-inline retry-btn">Try Again</button>
            </div>
        `;
    }

    function getInitials(name) {
        if (!name) return 'A';
        return name
            .split(' ')
            .map(part => part[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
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
            
            if (title.length < 5) {
                showError(titleInput, 'titleError', 'Title must be at least 5 characters long.');
                isValid = false;
            }
            
            if (category.length < 3) {
                showError(categoryInput, 'categoryError', 'Category must be at least 3 characters long.');
                isValid = false;
            }
            
            const authorRegex = /^[a-zA-Z\s]+$/;
            if (author.length < 3) {
                showError(authorInput, 'authorError', 'Author name must be at least 3 characters long.');
                isValid = false;
            } else if (!authorRegex.test(author)) {
                showError(authorInput, 'authorError', 'Author name can only contain letters and spaces.');
                isValid = false;
            }
            
            if (content.length < 20) {
                showError(contentInput, 'contentError', 'Blog content must be at least 20 characters long.');
                isValid = false;
            }
            
            if (!isValid) return;

            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerText = 'Publishing...';

            try {
                const response = await fetch('/api/blogs', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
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
    }

    // 3. Handle Standalone Edit Blog Page Submission (edit-blog.html)
    if (editForm) {
        initStandaloneEditPage();
    }

    async function initStandaloneEditPage() {
        const urlParams = new URLSearchParams(window.location.search);
        const blogId = urlParams.get('id');

        if (!blogId) {
            formFeedback.innerText = 'No blog ID specified for editing. Redirecting to home...';
            formFeedback.classList.add('error');
            setTimeout(() => window.location.href = 'index.html', 2000);
            return;
        }

        document.getElementById('editBlogId').value = blogId;

        try {
            const response = await fetch(`/api/blogs/${blogId}`);
            if (!response.ok) throw new Error('Blog not found');
            const result = await response.json();

            if (result.success && result.data) {
                const blog = result.data;
                document.getElementById('title').value = blog.title;
                document.getElementById('category').value = blog.category;
                document.getElementById('author').value = blog.author;
                document.getElementById('content').value = blog.content;
            } else {
                throw new Error('Failed to load blog data');
            }
        } catch (err) {
            console.error('Error fetching blog details:', err);
            formFeedback.innerText = 'Blog post not found or server error. Redirecting...';
            formFeedback.classList.add('error');
            setTimeout(() => window.location.href = 'index.html', 2000);
            return;
        }

        editForm.addEventListener('submit', async function(e) {
            e.preventDefault();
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

            if (title.length < 5) {
                showError(titleInput, 'titleError', 'Title must be at least 5 characters long.');
                isValid = false;
            }
            if (category.length < 3) {
                showError(categoryInput, 'categoryError', 'Category must be at least 3 characters long.');
                isValid = false;
            }
            const authorRegex = /^[a-zA-Z\s]+$/;
            if (author.length < 3) {
                showError(authorInput, 'authorError', 'Author name must be at least 3 characters long.');
                isValid = false;
            } else if (!authorRegex.test(author)) {
                showError(authorInput, 'authorError', 'Author name can only contain letters and spaces.');
                isValid = false;
            }
            if (content.length < 20) {
                showError(contentInput, 'contentError', 'Blog content must be at least 20 characters long.');
                isValid = false;
            }

            if (!isValid) return;

            const submitBtn = editForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerText = 'Saving Changes...';

            try {
                const response = await fetch(`/api/blogs/${blogId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title, category, author, content })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    formFeedback.innerText = 'Blog post updated successfully! Redirecting...';
                    formFeedback.classList.add('success');

                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500);
                } else {
                    submitBtn.disabled = false;
                    submitBtn.innerText = 'Update Post';
                    const errorMsg = result.errors ? result.errors.join(' ') : (result.message || 'Failed to update post.');
                    formFeedback.innerText = errorMsg;
                    formFeedback.classList.add('error');
                }
            } catch (error) {
                console.error('API Edit Error:', error);
                submitBtn.disabled = false;
                submitBtn.innerText = 'Update Post';
                formFeedback.innerText = 'Network error or server unreachable. Please try again.';
                formFeedback.classList.add('error');
            }
        });
    }

    // Common helper functions
    const inputs = document.querySelectorAll('.form-control');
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

    function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const iconSvg = type === 'success' 
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

        toast.innerHTML = `${iconSvg} <span>${escapeHTML(message)}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastOut 0.3s ease forwards';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3500);
    }
});

