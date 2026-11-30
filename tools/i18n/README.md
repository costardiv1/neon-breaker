# Traduções

O jogo é escrito em português. `www/js/i18n.js` traduz cada texto do canvas na hora de desenhar.

- `keys.txt`: os textos em português, um por linha (`#` = número, `{}` = um nome no meio da frase).
- `<idioma>.txt`: a tradução de cada linha, com o número da linha e um TAB na frente.
- `node tools/i18n/build.js www/js/lang` confere as tabelas (números, `#`, `{}`, linhas do diário com até 46 colunas) e gera `www/js/lang/<idioma>.js`.

Texto novo no jogo: acrescente no fim de `keys.txt` e a tradução no fim de cada `<idioma>.txt`.
Para achar textos sem tradução, abra o jogo num idioma e veja `__nb.missed` no console.
