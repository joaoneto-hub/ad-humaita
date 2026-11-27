#!/usr/bin/env bash
# Monta uma cópia limpa do site, só com o que ele usa, pronta para publicar
# (ex.: arrastar a pasta em https://app.netlify.com/drop).
# Uso: ./preparar-publicacao.sh
set -euo pipefail

ORIGEM="$(cd "$(dirname "$0")" && pwd)"
DESTINO="$ORIGEM/../site-ad-humaita-publicar"

rm -rf "$DESTINO"
mkdir -p "$DESTINO"

# Páginas, estilos e scripts
cp "$ORIGEM"/*.html "$ORIGEM"/*.css "$ORIGEM"/*.js "$DESTINO"/

# Imagens, sem as fotos originais (grandes) e a logo original
cp -r "$ORIGEM/img" "$DESTINO/img"
rm -rf "$DESTINO/img/RetiroEspiritual" "$DESTINO/img/logo-original.jpg"

# Avisa se alguma página aponta para um arquivo que não foi copiado
faltando=0
for ref in $(grep -ohE '(src|href)="[^"#:]+"|srcset="[^"]+"' "$DESTINO"/*.html \
             | sed -E 's/^[a-z]+="//; s/"$//' | tr ',' '\n' | awk '{print $1}' | sort -u); do
  if [ ! -e "$DESTINO/$ref" ]; then
    echo "ATENÇÃO: falta $ref"
    faltando=1
  fi
done

echo "Pasta pronta: $(cd "$DESTINO" && pwd) ($(du -sh "$DESTINO" | cut -f1))"
[ "$faltando" -eq 0 ] && echo "Todos os arquivos usados pelo site estão lá."
