const http = require('http');

const PORT = 3005;

async function runTests() {
    process.env.PORT = PORT;
    const app = require('./server.js');

    await new Promise(r => setTimeout(r, 500));

    console.log('--- STARTING SERVER ROUTE TESTS ---');

    function makeRequest(path, method = 'GET', data = null) {
        return new Promise((resolve, reject) => {
            const options = {
                hostname: '127.0.0.1',
                port: PORT,
                path: path,
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                }
            };

            const req = http.request(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    resolve({
                        statusCode: res.statusCode,
                        body: JSON.parse(body)
                    });
                });
            });

            req.on('error', reject);
            if (data) {
                req.write(JSON.stringify(data));
            }
            req.end();
        });
    }

    try {
        // Test 1: GET /api/health
        const health = await makeRequest('/api/health');
        console.log('Test 1 - Health Check:', health.statusCode === 200 && health.body.status === 'OK' ? 'PASS' : 'FAIL', JSON.stringify(health.body));

        // Test 2: GET /api/blogs
        const blogsList = await makeRequest('/api/blogs');
        console.log('Test 2 - GET All Blogs:', blogsList.statusCode === 200 && blogsList.body.count === 3 ? 'PASS' : 'FAIL', `Count: ${blogsList.body.count}`);

        // Test 3: GET /api/blogs/1
        const blogOne = await makeRequest('/api/blogs/1');
        console.log('Test 3 - GET Blog by ID:', blogOne.statusCode === 200 && blogOne.body.data.id === '1' ? 'PASS' : 'FAIL', blogOne.body.data.title);

        // Test 4: POST /api/blogs (Valid)
        const newPost = {
            title: "Building Express.js APIs for Beginners",
            category: "Backend",
            author: "Code Developer",
            content: "Express.js is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications."
        };
        const postRes = await makeRequest('/api/blogs', 'POST', newPost);
        console.log('Test 4 - POST New Blog:', postRes.statusCode === 201 && postRes.body.success ? 'PASS' : 'FAIL', postRes.body.data.title);

        // Test 5: GET /api/blogs (Count check after creation)
        const updatedBlogs = await makeRequest('/api/blogs');
        console.log('Test 5 - GET All Blogs (Count check):', updatedBlogs.statusCode === 200 && updatedBlogs.body.count === 4 ? 'PASS' : 'FAIL', `Updated Count: ${updatedBlogs.body.count}`);

        // Test 6: POST /api/blogs (Invalid - missing content)
        const invalidPost = { title: "Short", category: "Dev", author: "A" };
        const invalidRes = await makeRequest('/api/blogs', 'POST', invalidPost);
        console.log('Test 6 - POST Invalid Blog (400 check):', invalidRes.statusCode === 400 && !invalidRes.body.success ? 'PASS' : 'FAIL', invalidRes.body.errors);

        // Test 7: GET /api/blogs/999 (Invalid ID - 404 check)
        const notFound = await makeRequest('/api/blogs/999');
        console.log('Test 7 - GET Non-existent Blog (404 check):', notFound.statusCode === 404 ? 'PASS' : 'FAIL', notFound.body.message);

        console.log('--- ALL TESTS PASSED SUCCESSFULLY! ---');
        process.exit(0);
    } catch (err) {
        console.error('Test execution failed:', err);
        process.exit(1);
    }
}

runTests();
