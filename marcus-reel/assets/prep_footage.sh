#!/usr/bin/env bash
# Extracts the product's own footage (Marcus frontend/public) into 30 fps JPEG sequences for film.js.
# Usage: bash assets/prep_footage.sh /path/to/marcus-/frontend/public   (run from marcus-reel/)
set -euo pipefail
PUB="${1:-/home/user/marcus-/frontend/public}"
OUT="assets/seq"
mkdir -p "$OUT"
# name  file  in-point(s)  length(s)  mode(p=portrait full-bleed 1080x1920, l=landscape box 1080x608)
clip() {
  local name=$1 file=$2 ss=$3 len=$4 mode=$5
  mkdir -p "$OUT/$name"; rm -f "$OUT/$name"/*.jpg
  if [ "$mode" = p ]; then vf="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
  else vf="scale=1080:608:force_original_aspect_ratio=increase,crop=1080:608"; fi
  ffmpeg -v error -y -ss "$ss" -t "$len" -i "$PUB/$file" -vf "fps=30,$vf" -q:v 3 "$OUT/$name/%03d.jpg"
  echo "$name $(ls "$OUT/$name" | wc -l)"
}
clip b_laptop   card-videos/5495845-5495845-hd_1920_1080_30fps.mp4 1.0 1.4 l
clip b_creator  card-videos/6763107-6763107-hd_1080_1920_25fps.mp4 2.0 1.4 p
clip b_set      card-videos/31916293-13595533_1920_1080_60fps.mp4  1.0 1.4 l
clip b_waiting  card-videos/7261920-7261920-hd_1080_1920_25fps.mp4 2.0 1.4 p
clip b_team     card-videos/6804661-6804661-hd_1366_720_25fps.mp4  2.0 1.4 l
clip b_tripod   card-videos/4962733-4962733-hd_1080_1920_25fps.mp4 1.0 1.4 p
clip c_brand    card-videos/marketing-brand.mp4                    1.0 1.4 p
clip c_ugc1     card-videos/8370531-8370531-hd_1080_1920_30fps.mp4 1.0 0.6 p
clip c_ugc2     card-videos/9032413-9032413-hd_1080_1920_25fps.mp4 1.0 0.6 p
clip c_ugc3     card-videos/marketing-ugc.mp4                      1.5 0.6 p
clip c_film     card-videos/marketing-film.mp4                     1.0 1.4 l
clip c_posts    card-videos/marketing-posts.mp4                    1.0 1.4 l
clip c_ads      enterprise/ent-3d-headphones.mp4                   2.0 1.4 p
clip c_leads    card-videos/8170609-8170609-hd_1280_720_25fps.mp4  1.0 1.4 l
clip c_auto     card-videos/marketing-autopilot.mp4                1.0 1.4 p
clip c_beans    card-videos/26885213-12025949_1920_1080_25fps.mp4  1.0 2.0 l
