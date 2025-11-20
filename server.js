const express = require("express");
const fs = require("fs");
const crypto = require("crypto");
const app = express();
const PORT = 3000;

// Load database (or create)
let db = {};
if (fs.existsSync("./links.json")) {
    db = JSON.parse(fs.readFileSync("./links.json"));
}

app.use(express.json());
app.use(express.static("public"));

// Generate random short code
function generateCode() {
    return crypto.randomBytes(3).toString("hex");
}

// Create short URL
app.post("/api/shorten", (req, res) => {
    const { url } = req.body;

    if (!url || !url.startsWith("http")) {
        return res.status(400).json({ error: "Invalid URL" });
    }

    const code = generateCode();
    db[code] = url;

    fs.writeFileSync("./links.json", JSON.stringify(db, null, 2));

    res.json({
        short: `http://localhost:${PORT}/${code}`
    });
});

// Redirect short URL
app.get("/:code", (req, res) => {
    const code = req.params.code;

    if (db[code]) {
        return res.redirect(db[code]);
    }

    res.status(404).send("Link not found");
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
