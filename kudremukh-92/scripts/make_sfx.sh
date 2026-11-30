#!/usr/bin/env bash
# Synthesised placeholder SFX (no third-party audio). Replace files in public/sfx/ freely.
set -euo pipefail
cd "$(dirname "$0")/../public" && mkdir -p sfx
F="ffmpeg -v error -y"
# buzzer: two detuned square-ish tones, 0.5 s
$F -f lavfi -i "aevalsrc='0.35*(sgn(sin(2*PI*110*t))+0.6*sgn(sin(2*PI*116*t)))*exp(-1.5*t)':d=0.55:s=44100" -af "lowpass=f=1800,afade=t=out:st=0.45:d=0.1" sfx/buzzer.mp3
# paper rustle: band-passed noise bursts, 0.8 s
$F -f lavfi -i "anoisesrc=d=0.8:c=pink:a=0.6:s=44100" -af "highpass=f=1500,lowpass=f=7000,volume='0.4+0.6*abs(sin(2*PI*7*t))':eval=frame,afade=t=in:d=0.05,afade=t=out:st=0.5:d=0.3" sfx/paper.mp3
# machinery wind-down: falling hum + rumble, 2.5 s
$F -f lavfi -i "aevalsrc='0.5*sin(2*PI*(90*t-12*t*t))*exp(-0.6*t)+0.25*sin(2*PI*(180*t-24*t*t))*exp(-0.8*t)':d=2.5:s=44100" -f lavfi -i "anoisesrc=d=2.5:c=brown:a=0.3:s=44100" -filter_complex "[1]lowpass=f=300,afade=t=out:st=0.5:d=2[n];[0][n]amix=inputs=2:normalize=0,afade=t=out:st=2:d=0.5" sfx/winddown.mp3
# birdsong + stream, 6 s
$F -f lavfi -i "anoisesrc=d=6:c=white:a=0.25:s=44100" -f lavfi -i "aevalsrc='0.18*sin(2*PI*(3200+900*sin(2*PI*9*t))*t)*lt(mod(t,1.3),0.18)+0.12*sin(2*PI*(4100+600*sin(2*PI*13*t))*t)*lt(mod(t+0.6,1.9),0.12)':d=6:s=44100" -filter_complex "[0]bandpass=f=1200:w=1800,volume=0.6[s];[s][1]amix=inputs=2:normalize=0,afade=t=in:d=0.6,afade=t=out:st=4.5:d=1.5" sfx/birds-stream.mp3
ls -la sfx
