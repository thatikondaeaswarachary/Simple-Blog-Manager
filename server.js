const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from current directory
app.use(express.static(path.join(__dirname)));

// In-memory data store for blog posts
let blogs = [
    {
        id: "1",
        title: "The Future of AI in Web Development",
        category: "Technology",
        author: "Jane Doe",
        content: "Explore how artificial intelligence is shaping the way we build and design websites in the modern era. Machine learning models are helping developers automate code generation, enhance user personalization, and streamline testing workflows.",
        excerpt: "Explore how artificial intelligence is shaping the way we build and design websites in the modern era.",
        date: "July 19, 2026"
    },
    {
        id: "2",
        title: "Mastering UI/UX Principles",
        category: "Design",
        author: "John Smith",
        content: "A comprehensive guide to understanding user experience and creating interfaces that captivate and convert. Good design is not just how it looks, but how it works for real users under real conditions.",
        excerpt: "A comprehensive guide to understanding user experience and creating interfaces that captivate and convert.",
        date: "July 18, 2026"
    },
    {
        id: "3",
        title: "10 Tools for Better Workflow",
        category: "Productivity",
        author: "Alex Johnson",
        content: "Boost your daily productivity with these essential tools designed for developers and designers alike. From CLI enhancements to browser extensions, these picks will speed up your day-to-day tasks.",
        excerpt: "Boost your daily productivity with these essential tools designed for developers and designers alike.",
        date: "July 15, 2026"
    }
];

// Helper function to format date
function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}

// GET /api/health - Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Simple Blog Manager API is running smoothly.',
        timestamp: new Date().toISOString()
    });
});

// GET /api/blogs - Get all blog posts
app.get('/api/blogs', (req, res) => {
    res.status(200).json({
        success: true,
        count: blogs.length,
        data: blogs
    });
});

// GET /api/blogs/:id - Get a single blog post by ID
app.get('/api/blogs/:id', (req, res) => {
    const blogId = req.params.id;
    const blog = blogs.find(b => b.id === blogId);

    if (!blog) {
        return res.status(404).json({
            success: false,
            message: `Blog post with ID '${blogId}' not found.`
        });
    }

    res.status(200).json({
        success: true,
        data: blog
    });
});

// POST /api/blogs - Create a new blog post
app.post('/api/blogs', (req, res) => {
    const { title, category, author, content } = req.body;

    // Validation
    const errors = [];

    if (!title || typeof title !== 'string' || title.trim().length < 5) {
        errors.push('Title is required and must be at least 5 characters long.');
    }

    if (!category || typeof category !== 'string' || category.trim().length < 3) {
        errors.push('Category is required and must be at least 3 characters long.');
    }

    if (!author || typeof author !== 'string' || author.trim().length < 3) {
        errors.push('Author name is required and must be at least 3 characters long.');
    }

    if (!content || typeof content !== 'string' || content.trim().length < 20) {
        errors.push('Content is required and must be at least 20 characters long.');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors
        });
    }

    // Create new blog post object
    const newBlog = {
        id: Date.now().toString(),
        title: title.trim(),
        category: category.trim(),
        author: author.trim(),
        content: content.trim(),
        excerpt: content.trim().length > 120 ? content.trim().substring(0, 117) + '...' : content.trim(),
        date: formatDate(new Date())
    };

    blogs.unshift(newBlog); // Add to the top of the list

    res.status(201).json({
        success: true,
        message: 'Blog post created successfully!',
        data: newBlog
    });
});

// PUT /api/blogs/:id - Update an existing blog post
app.put('/api/blogs/:id', (req, res) => {
    const blogId = req.params.id;
    const blogIndex = blogs.findIndex(b => b.id === blogId);

    if (blogIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `Blog post with ID '${blogId}' not found.`
        });
    }

    const { title, category, author, content } = req.body;
    const errors = [];

    if (!title || typeof title !== 'string' || title.trim().length < 5) {
        errors.push('Title is required and must be at least 5 characters long.');
    }

    if (!category || typeof category !== 'string' || category.trim().length < 3) {
        errors.push('Category is required and must be at least 3 characters long.');
    }

    if (!author || typeof author !== 'string' || author.trim().length < 3) {
        errors.push('Author name is required and must be at least 3 characters long.');
    }

    if (!content || typeof content !== 'string' || content.trim().length < 20) {
        errors.push('Content is required and must be at least 20 characters long.');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors
        });
    }

    // Update existing blog object
    const updatedBlog = {
        ...blogs[blogIndex],
        title: title.trim(),
        category: category.trim(),
        author: author.trim(),
        content: content.trim(),
        excerpt: content.trim().length > 120 ? content.trim().substring(0, 117) + '...' : content.trim()
    };

    blogs[blogIndex] = updatedBlog;

    res.status(200).json({
        success: true,
        message: 'Blog post updated successfully!',
        data: updatedBlog
    });
});

// DELETE /api/blogs/:id - Delete a blog post by ID
app.delete('/api/blogs/:id', (req, res) => {
    const blogId = req.params.id;
    const blogIndex = blogs.findIndex(b => b.id === blogId);

    if (blogIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `Blog post with ID '${blogId}' not found.`
        });
    }

    const [deletedBlog] = blogs.splice(blogIndex, 1);

    res.status(200).json({
        success: true,
        message: 'Blog post deleted successfully!',
        data: deletedBlog
    });
});

// 404 Handler for API endpoints
app.use('/api/*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found.'
    });
});

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Simple Blog Manager server is running on http://localhost:${PORT}`);
});
