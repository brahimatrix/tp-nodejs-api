// postManager.js
const fs = require('fs');
const path = require('path');

const POSTS_FILE = path.join(__dirname, 'posts.json');

// Lire tous les posts
function getAllPosts(callback) {
    fs.readFile(POSTS_FILE, 'utf8', (err, data) => {
        if (err) {
            return callback(err, null);
        }
        try {
            const posts = JSON.parse(data);
            return callback(null, posts);
        } catch (parseError) {
            return callback(parseError, null);
        }
    });
}

// Obtenir un post par ID
function getPost(id, callback) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
        return callback(new Error('ID invalide'), null);
    }

    getAllPosts((err, posts) => {
        if (err) {
            return callback(err, null);
        }
        const post = posts.find((p) => p.id === numericId) || null;
        return callback(null, post);
    });
}

// Insérer un nouveau post
function insertPost(newPost, callback) {
    getAllPosts((err, posts) => {
        if (err) {
            return callback(err, null);
        }

        const maxId = posts.reduce((max, p) => (p.id > max ? p.id : max), 0);
        const postToInsert = {
            userId: Number(newPost.userId) || 1,
            id: maxId + 1,
            title: String(newPost.title || '').trim(),
            body: String(newPost.body || '').trim()
        };

        posts.push(postToInsert);

        savePosts(posts, (saveErr) => {
            if (saveErr) {
                return callback(saveErr, null);
            }
            return callback(null, postToInsert);
        });
    });
}

// Mettre à jour un post
function updatePost(id, updatedPost, callback) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
        return callback(new Error('ID invalide'), null);
    }

    getAllPosts((err, posts) => {
        if (err) {
            return callback(err, null);
        }

        const index = posts.findIndex((p) => p.id === numericId);
        if (index === -1) {
            return callback(null, null);
        }

        const existing = posts[index];
        posts[index] = {
            userId: updatedPost.userId !== undefined ? Number(updatedPost.userId) : existing.userId,
            id: existing.id,
            title: updatedPost.title !== undefined ? String(updatedPost.title).trim() : existing.title,
            body: updatedPost.body !== undefined ? String(updatedPost.body).trim() : existing.body
        };

        savePosts(posts, (saveErr) => {
            if (saveErr) {
                return callback(saveErr, null);
            }
            return callback(null, posts[index]);
        });
    });
}

// Supprimer un post
function deletePost(id, callback) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
        return callback(new Error('ID invalide'), null);
    }

    getAllPosts((err, posts) => {
        if (err) {
            return callback(err, null);
        }

        const index = posts.findIndex((p) => p.id === numericId);
        if (index === -1) {
            return callback(null, null);
        }

        const [deletedPost] = posts.splice(index, 1);

        savePosts(posts, (saveErr) => {
            if (saveErr) {
                return callback(saveErr, null);
            }
            return callback(null, deletedPost);
        });
    });
}

// Fonction utilitaire pour sauvegarder les posts
function savePosts(posts, callback) {
    fs.writeFile(POSTS_FILE, JSON.stringify(posts, null, 2), 'utf8', (err) => {
        if (err) {
            return callback(err);
        }
        return callback(null);
    });
}

// Exporter les fonctions
module.exports = {
    getAllPosts,
    getPost,
    insertPost,
    updatePost,
    deletePost
};
