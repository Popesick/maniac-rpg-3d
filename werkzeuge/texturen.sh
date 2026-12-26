#!/bin/sh
# Verkleinert die Quelltexturen nach texturen/*.webp (_n = Normalen). sh werkzeuge/texturen.sh <Quellordner>
set -e; Q=$1; Z=$(dirname "$0")/../texturen; mkdir -p "$Z"
IFS='
'
D="$Q/x/dorf/Medieval Village MegaKit[Standard]/glTF"; B="$Q/x/basis/Universal Base Characters[Standard]"; K="$Q/x/kleid/Modular Character Outfits - Fantasy[Standard]/Textures"
b() { magick -limit memory 400MiB "$1" $5 -resize $3x$3 -quality $4 "$Z/$2.webp"; }
for p in WoodTrim:holz Plaster:putz UnevenBrick:bruchstein RockTrim:werkstein RoundTiles:ziegel Brick:backstein; do b "$D/T_${p%:*}_BaseColor.png" ${p#*:} 1024 82; b "$D/T_${p%:*}_Normal.png" ${p#*:}_n 1024 85 -strip; done
b "$D/T_VineLeaf_png.png" ranke 256 85
b "$B/Base Characters/Textures/T_Superhero_Male_Ligh.png" haut 1024 85; b "$B/Base Characters/Godot - UE/T_Superhero_Male_Normal.png" haut_n 1024 85; b "$B/Base Characters/Godot - UE/T_Eye_Brown.png" auge 256 90
b "$B/Base Characters/Textures/T_Superhero_Female_Light_BaseColor.png" fhaut 1024 85; b "$B/Base Characters/Godot - UE/T_Superhero_Female_Normal.png" fhaut_n 1024 85
b "$B/Base Characters/Godot - UE/T_Hair_1_BaseColor.png" haar1 512 85; b "$B/Base Characters/Godot - UE/T_Hair_1_Normal.png" haar1_n 512 85; b "$B/Base Characters/Godot - UE/T_Hair_2_BaseColor.png" haar2 512 85; b "$B/Base Characters/Godot - UE/T_Hair_2_Normal.png" haar2_n 512 85
b "$K/Peasant/T_Peasant_BaseColor.png" bauer1 1024 82; b "$K/Peasant/T_Peasant_2_BaseColor.png" bauer2 1024 82; b "$K/Peasant/T_Peasant_3_BaseColor.png" bauer3 1024 82; b "$K/Peasant/T_Peasant_Normal.png" bauer_n 1024 85
b "$K/Ranger/T_Ranger_2_BaseColor.png" wald2 1024 82; b "$K/Ranger/T_Ranger_3_BaseColor.png" wald3 1024 82; b "$K/Ranger/T_Ranger_Normal.png" wald_n 1024 85
# Entfärbte, aufgehellte Kleidung: bekommt ihre Farbe erst im Spiel (js/leute.js)
magick "$K/Peasant/T_Peasant_3_BaseColor.png" -resize 1024x1024 -modulate 100,22 -gamma 1.7 -quality 82 "$Z/bauer0.webp"; magick "$K/Ranger/T_Ranger_3_BaseColor.png" -resize 1024x1024 -modulate 100,22 -gamma 1.9 -quality 82 "$Z/wald0.webp"
for p in cobblestone_floor_04:pflaster brown_mud_leaves_01:erde leafy_grass:gras; do b "$Q/ph/${p%:*}_diff.jpg" ${p#*:} 1024 78; b "$Q/ph/${p%:*}_nor_gl.jpg" ${p#*:}_n 512 82; done
for p in Furniture:moebel Metal:metall; do b "$Q/x/dinge/Exports/glTF/T_Trim_${p%:*}_BaseColor.png" ${p#*:} 512 82; b "$Q/x/dinge/Exports/glTF/T_Trim_${p%:*}_Normal.png" ${p#*:}_n 512 85; done
for p in Props:kram Cloth:stoffbahn; do b "$Q/x/dinge_neu/Exports/glTF/T_Trim_${p%:*}_BaseColor.png" ${p#*:} 512 82; b "$Q/x/dinge_neu/Exports/glTF/T_Trim_${p%:*}_Normal.png" ${p#*:}_n 512 85; done
N=$(dirname "$(find "$Q/x/natur" -name Leaves_NormalTree.png | head -1)")
b "$N/Leaves_NormalTree.png" blatt1 512 84
b "$N/Leaf_Pine.png" nadel 512 84
b "$N/Leaves_TwistedTree.png" blatt2 512 84
b "$N/Leaves.png" kraut 512 84
b "$N/Bark_NormalTree.png" rinde1 512 84
b "$N/Bark_NormalTree_Normal.png" rinde1_n 512 84
b "$N/Bark_TwistedTree.png" rinde2 512 84
b "$N/Bark_TwistedTree_Normal.png" rinde2_n 512 84
b "$N/Rocks_Diffuse.png" fels 512 84
b "$N/Mushrooms.png" pilz 256 84
# Vom zweiten Körper dient nur der Kopf: alles außerhalb wird zur glatten Hautfläche
magick "$Z/fhaut.webp" -fill '#c87c58' -draw 'rectangle 0,362 1023,1023' -draw 'rectangle 560,0 1023,1023' -quality 85 "$Z/fhaut.webp"; magick "$Z/fhaut_n.webp" -fill '#8080ff' -draw 'rectangle 0,362 1023,1023' -draw 'rectangle 560,0 1023,1023' -quality 85 "$Z/fhaut_n.webp"
du -sh "$Z"
