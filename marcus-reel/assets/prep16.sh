#!/usr/bin/env bash
# 16:9 cut: extracts the product's own footage (Marcus frontend/public) into 30 fps JPEG sequences.
# L = landscape full-bleed 1280x720 (cover crop), P = portrait object 540x960. Run from marcus-reel/.
set -euo pipefail
PUB="${1:-/home/user/marcus-/frontend/public}"; CV=card-videos; EN=enterprise
OUT="assets/seq"; mkdir -p "$OUT"
clip() {
  local name=$1 file=$2 ss=$3 len=$4 mode=$5
  mkdir -p "$OUT/$name"; rm -f "$OUT/$name"/*.jpg
  if [ "$mode" = P ]; then vf="scale=540:960:force_original_aspect_ratio=increase,crop=540:960"
  else vf="scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720"; fi
  ffmpeg -v error -y -ss "$ss" -t "$len" -i "$PUB/$file" -vf "fps=30,$vf" -q:v 3 "$OUT/$name/%03d.jpg"
  echo "$name $(ls "$OUT/$name" | wc -l)"
}
# act 1 (black & white)
clip k_beans   $CV/26885213-12025949_1920_1080_25fps.mp4 1.0 2.2 L
clip k_serum   $CV/7019510-7019510-hd_1920_1080_25fps.mp4 2.3 2.2 L
clip k_flat    $CV/4405852-4405852-hd_1920_1080_25fps.mp4 5.8 1.2 L
clip k_set     $CV/31916293-13595533_1920_1080_60fps.mp4  1.0 1.6 L
clip k_creator $CV/6763107-6763107-hd_1080_1920_25fps.mp4 2.0 1.2 P
clip k_chart   $CV/36328573-15406867_1280_720_25fps.mp4  2.0 1.2 L
clip k_shake   $CV/8170609-8170609-hd_1280_720_25fps.mp4  1.0 2.2 L
clip k_team    $CV/7414172-7414172-hd_1280_720_24fps.mp4  2.0 2.2 L
clip k_alone   $CV/7261920-7261920-hd_1080_1920_25fps.mp4 2.0 3.6 P
# act 2 (colour)
clip c_brand   $CV/marketing-brand.mp4  1.0 1.6 P
clip c_cpg     $EN/ent-hero-cpg.mp4     2.0 1.6 L
clip c_u1      $CV/8370531-8370531-hd_1080_1920_30fps.mp4 1.0 2.2 P
clip c_u2      $CV/8993470-8993470-hd_1080_1920_30fps.mp4 1.0 2.2 P
clip c_u3      $CV/9032413-9032413-hd_1080_1920_25fps.mp4 1.0 2.2 P
clip c_film    $CV/marketing-film.mp4   4.0 2.2 L
clip c_posts   $CV/marketing-posts.mp4  0.3 2.2 L
clip c_run     $CV/marketing-ugc.mp4    5.0 1.6 P
clip c_ads     $EN/ent-3d-headphones.mp4 2.0 1.8 P
clip c_ads2    $CV/marketing-ads.mp4    0.5 1.8 P
clip c_leads   $CV/marketing-leads.mp4  0.3 3.0 L
clip c_car     $EN/ent-hero-car.mp4     2.5 2.2 L
clip c_auto    $CV/marketing-autopilot.mp4 0.5 2.2 P
# flash montage
i=0; for spec in "$EN/ent-hero-cpg.mp4 6" "$EN/ent-3d-headphones.mp4 8" "$CV/marketing-film.mp4 6.5" "$CV/marketing-posts.mp4 5.5" \
  "$CV/marketing-autopilot.mp4 6.5" "$EN/ent-3d-engine.mp4 2" "$EN/ent-hero-realestate.mp4 6" "$CV/marketing-ugc.mp4 6.6"; do
  set -- $spec; clip m_$i "$1" "$2" 0.35 L; i=$((i+1)); done
# human cutaways (ref 2's hand-on-mouse rhythm)
clip k_typing  $CV/5495845-5495845-hd_1920_1080_30fps.mp4 1.0 1.2 L
clip k_phone   $CV/8357900-8357900-hd_1366_720_25fps.mp4  2.0 1.2 L
