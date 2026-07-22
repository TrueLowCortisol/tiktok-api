const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
app.use(cors());

// Função auxiliar para fazer requisições HTTP seguras
function fetchJson(url) {
    return new Promise((resolve, reject) => {
        https.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    reject(e);
                }
            });
        }).on('error', err => reject(err));
    });
}

app.get('/scan/:username', async (req, res) => {
    const username = req.params.username.replace('@', '').trim();

    if (!username) {
        return res.status(400).json({ status: "error", message: "Usuário inválido." });
    }

    try {
        const url = `https://www.tikwm.com/api/user/posts?unique_id=${username}&count=10`;
        const result = await fetchJson(url);

        if (result && result.code === 0 && result.data && result.data.videos) {
            const posts = result.data.videos;
            const author = posts[0] ? posts[0].author : {};

            return res.json({
                status: "success",
                account_info: {
                    nickname: author.nickname || username,
                    avatar: author.avatar || "",
                    signature: author.signature || "Sem bio registrada."
                },
                statistics: {
                    followers: "Ver no App",
                    following: "Ver no App",
                    hearts: posts.reduce((acc, v) => acc + (v.digg_count || 0), 0).toLocaleString(),
                    videos: posts.length.toString()
                },
                followers_list: [],
                following_list: [],
                recent_videos: posts.map(v => ({
                    description: v.title || "Sem legenda",
                    views: v.play_count ? v.play_count.toLocaleString() : "0",
                    likes: v.digg_count ? v.digg_count.toLocaleString() : "0"
                }))
            });
        } else {
            return res.status(404).json({
                status: "error",
                message: "Usuário não encontrado ou sem vídeos públicos."
            });
        }
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: "Erro interno no servidor de consulta."
        });
    }
});

module.exports = app;
