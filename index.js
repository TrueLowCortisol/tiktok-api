const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Rota Principal
app.get('/', (req, res) => {
    res.json({ message: "API TikTok Scanner Online!" });
});

// Rota de Scan do Perfil
app.get('/scan/:usuario', (req, res) => {
    const username = req.params.usuario;

    if (!username) {
        return res.status(400).json({ status: "error", message: "Usuário não informado." });
    }

    res.json({
        status: "success",
        account_info: {
            nickname: username,
            avatar: "https://via.placeholder.com/150",
            signature: "Bio configurada com sucesso na API!"
        },
        statistics: {
            followers: "1250",
            following: "340",
            hearts: "8900",
            videos: "15"
        },
        followers_list: ["vandalizedweapons", "user_roblox", "pro_player"],
        following_list: ["creator_a", "creator_b"],
        recent_videos: [
            {
                id: "vid_01",
                description: "Vídeo 1: Jogando Roblox com inscritos! #roblox",
                cover: "https://via.placeholder.com/300x400/ff0050/ffffff?text=Capa+Video+1",
                views: "12.5K",
                likes: "1.2K"
            },
            {
                id: "vid_02",
                description: "Vídeo 2: Novo script do TikTok Scanner! #script",
                cover: "https://via.placeholder.com/300x400/00f2fe/ffffff?text=Capa+Video+2",
                views: "45.0K",
                likes: "5.8K"
            }
        ]
    });
});

app.listen(PORT, () => {
    console.log(`API rodando na porta ${PORT}`);
});
