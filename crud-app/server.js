const express = require('express');
const path = require('path');
const app = express();

// Phục vụ static files từ thư mục build của React
app.use(express.static(path.join(__dirname, 'client/build')));

// Route fallback cho React Router
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));