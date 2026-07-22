const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());

app.get('/scan/:username', async (req, res) => {
    // Remove @ e espaços caso o usuário envie
    const username = req.params.username.replace('@', '').trim();

    if (!username) {
        return res.status(400).json({ status: "error", message: "Usuário inválido." });
    }

    try {
        // Requisição para buscar os dados completos do usuário + posts
        const response = await fetch(`https://www.tikwm.com/api/user/posts?unique_id=${username}&count=10`);
        const result = await response.json();

        // Se encontrou o usuário e tem dados
        if (result.code === 0 && result.data && result.data.videos) {
            const posts = result.data.videos;
            const author = posts[0] ? posts[0].author : {};

            // Formatação completa dos dados
            return res.json({
                status: "success",
                account_info: {
                    nickname: author.nickname || username,
                    avatar: author.avatar || "",
                    signature: author.signature || "Sem bio definida."
                },
                statistics: {
                    followers: "Ver no TikTok", // O TikWM oculta estatísticas exatas de seguidores por privacidade
                    following: "Ver no TikTok",
                    hearts: posts.reduce((acc, v) => acc + (v.digg_count || 0), 0).toLocaleString(), // Soma de likes dos vídeos recentes
                    videos: posts.length
                },
                followers_list: [], // O TikTok bloqueia lista de seguidores por Web Scraping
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
                message: "Usuário não encontrado ou conta privada."
            });
        }
    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: "Erro ao conectar com os servidores do TikTok."
        });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
