// server.js
const http = require('http');
const { URL } = require('url');
const postManager = require('./postManager');

const PORT = 3000;

// Fonction pour parser le body JSON
function parseJsonBody(request, callback) {
    let body = '';
    request.on('data', chunk => {
        body += chunk.toString();
    });
    request.on('end', () => {
        try {
            const data = JSON.parse(body);
            callback(null, data);
        } catch (error) {
            callback(error, null);
        }
    });
}

// Créer le serveur en testant sur la méthode HTTP method et le pathname
const server = http.createServer((request, response) => {
    const parsedUrl = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = request.method;

    // Headers CORS pour permettre l'accès depuis le client web
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    response.setHeader('Content-Type', 'application/json; charset=utf-8');

    // Répondre aux requêtes préflight CORS (OPTIONS)
    if (method === 'OPTIONS') {
        response.writeHead(204);
        response.end();
        return;
    }

    // Extraire l'ID éventuel pour les routes /api/posts/:id
    const postIdMatch = pathname.match(/^\/api\/posts\/([^/]+)$/);
    const postId = postIdMatch ? Number(postIdMatch[1]) : null;
    const hasValidId = postIdMatch !== null && Number.isInteger(postId) && postId > 0;

    // Routes API

    // GET /api/posts - Obtenir tous les posts
    if (pathname === '/api/posts' && method === 'GET') {
        postManager.getAllPosts((err, posts) => {
            if (err) {
                response.writeHead(500);
                response.end(JSON.stringify({ error: 'Erreur serveur' }));
            } else {
                response.writeHead(200);
                response.end(JSON.stringify(posts));
            }
        });
    }

    // GET /api/posts/:id - Obtenir un post par ID
    else if (postIdMatch && method === 'GET') {
        if (!hasValidId) {
            response.writeHead(400);
            response.end(JSON.stringify({ error: 'ID invalide' }));
            return;
        }

        postManager.getPost(postId, (err, post) => {
            if (err) {
                response.writeHead(500);
                response.end(JSON.stringify({ error: 'Erreur serveur' }));
            } else if (!post) {
                response.writeHead(404);
                response.end(JSON.stringify({ error: 'Post non trouvé' }));
            } else {
                response.writeHead(200);
                response.end(JSON.stringify(post));
            }
        });
    }

    // POST /api/posts - Créer un nouveau post
    else if (pathname === '/api/posts' && method === 'POST') {
        parseJsonBody(request, (parseErr, data) => {
            if (parseErr || !data || typeof data !== 'object') {
                response.writeHead(400);
                response.end(JSON.stringify({ error: 'JSON invalide' }));
                return;
            }

            if (!data.title || !data.body) {
                response.writeHead(400);
                response.end(JSON.stringify({ error: 'Les champs title et body sont requis' }));
                return;
            }

            postManager.insertPost(data, (err, createdPost) => {
                if (err) {
                    response.writeHead(500);
                    response.end(JSON.stringify({ error: 'Erreur serveur' }));
                } else {
                    response.writeHead(201);
                    response.end(JSON.stringify(createdPost));
                }
            });
        });
    }

    // PUT /api/posts/:id - Mettre à jour un post
    else if (postIdMatch && method === 'PUT') {
        if (!hasValidId) {
            response.writeHead(400);
            response.end(JSON.stringify({ error: 'ID invalide' }));
            return;
        }

        parseJsonBody(request, (parseErr, data) => {
            if (parseErr || !data || typeof data !== 'object') {
                response.writeHead(400);
                response.end(JSON.stringify({ error: 'JSON invalide' }));
                return;
            }

            postManager.updatePost(postId, data, (err, updatedPost) => {
                if (err) {
                    response.writeHead(500);
                    response.end(JSON.stringify({ error: 'Erreur serveur' }));
                } else if (!updatedPost) {
                    response.writeHead(404);
                    response.end(JSON.stringify({ error: 'Post non trouvé' }));
                } else {
                    response.writeHead(200);
                    response.end(JSON.stringify(updatedPost));
                }
            });
        });
    }

    // DELETE /api/posts/:id - Supprimer un post
    else if (postIdMatch && method === 'DELETE') {
        if (!hasValidId) {
            response.writeHead(400);
            response.end(JSON.stringify({ error: 'ID invalide' }));
            return;
        }

        postManager.deletePost(postId, (err, deletedPost) => {
            if (err) {
                response.writeHead(500);
                response.end(JSON.stringify({ error: 'Erreur serveur' }));
            } else if (!deletedPost) {
                response.writeHead(404);
                response.end(JSON.stringify({ error: 'Post non trouvé' }));
            } else {
                response.writeHead(200);
                response.end(JSON.stringify({ message: 'Post supprimé avec succès', post: deletedPost }));
            }
        });
    }

    // Route non trouvée
    else {
        response.writeHead(404);
        response.end(JSON.stringify({ error: 'Route non trouvée' }));
    }
});

// Démarrer le serveur
server.listen(PORT, () => {
    console.log(`✅ Serveur API démarré sur http://localhost:${PORT}`);
    console.log('Routes disponibles:');
    console.log('  GET    /api/posts');
    console.log('  GET    /api/posts/:id');
    console.log('  POST   /api/posts');
    console.log('  PUT    /api/posts/:id');
    console.log('  DELETE /api/posts/:id');
});
