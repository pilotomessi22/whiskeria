# Whiskeria Mídia, Araruama-RJ

Site estático de uma página (HTML, CSS e JS, sem build) para tabacaria, lounge bar e narguilé. Todo o atendimento vai pelo WhatsApp.

## Antes de entregar
Edite o bloco `CONFIG` no topo de `main.js`:

| Campo | O que é |
|---|---|
| `whatsapp` | Número com DDI e DDD, só dígitos (ex.: `5522998887766`) |
| `instagram` | Link do perfil |
| `endereco` | Endereço que aparece no rodapé |
| `horario` | Horário de funcionamento (vazio = "chama no Whats") |

Cada botão tem a própria mensagem pronta no atributo `data-wa` do `index.html`.

## Publicar
Qualquer hospedagem estática: arraste a pasta para o Netlify Drop, ou use Vercel ou GitHub Pages.

## Efeitos (portados do tema Dewleigh)
Letras subindo de uma máscara, texto entrando palavra por palavra, fotos abrindo com clip-path, linhas que se desenham, rótulos de botão rolando, botões magnéticos, tilt 3D nos cards, preview que segue o cursor, faixa que acelera com o scroll, header de vidro, profundidade ligada ao scroll, fumaça em canvas no hero e gate de 18+.
Tudo respeita `prefers-reduced-motion`.
