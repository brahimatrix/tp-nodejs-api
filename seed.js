// seed.js
const https = require('https');
const fs = require('fs');
const path = require('path');

// URL de l'API
const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const POSTS_FILE = path.join(__dirname, 'posts.json');

// Fonction pour récupérer les posts
function fetchPosts() {
    console.log(`Récupération des posts depuis ${API_URL}...`);

    https.get(API_URL, (response) => {
        if (response.statusCode !== 200) {
            console.error(`❌ Erreur HTTP : statut ${response.statusCode}`);
            response.resume();
            process.exitCode = 1;
            return;
        }

        let rawData = '';

        response.on('data', (chunk) => {
            rawData += chunk;
        });

        response.on('end', () => {
            try {
                const posts = JSON.parse(rawData);
                savePosts(posts);
            } catch (parseError) {
                console.error('❌ Erreur lors du parsing JSON :', parseError.message);
                process.exitCode = 1;
            }
        });
    }).on('error', (error) => {
        console.error('❌ Erreur lors de la requête HTTPS :', error.message);
        process.exitCode = 1;
    });
}

// Fonction pour sauvegarder les posts
function savePosts(posts) {
    fs.writeFile(POSTS_FILE, JSON.stringify(posts, null, 2), 'utf8', (err) => {
        if (err) {
            console.error('❌ Erreur lors de la sauvegarde dans posts.json :', err.message);
            process.exitCode = 1;
            return;
        }
        console.log(`✅ ${posts.length} posts sauvegardés dans ${POSTS_FILE}`);
    });
}

// Exécution du script
fetchPosts();
