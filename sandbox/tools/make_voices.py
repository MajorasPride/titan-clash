# Makes the sandbox voice cast (T054 + T072) offline with Kokoro TTS and writes sandbox/src/29-sound-data.js
# (small mono mp3s as base64).
# Licenses: Kokoro-82M weights + voices: Apache 2.0; kokoro-onnx runner: MIT; misaki (Japanese phonemes): Apache 2.0;
# pyopenjtalk / fugashi + unidic-lite (used by misaki[ja]): MIT / BSD. Monster filters are our own code (numpy).
# Needs: pip install kokoro-onnx soundfile "misaki[ja]" numpy scipy --break-system-packages, ffmpeg, and the two model files from
# https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 (kokoro-v1.0.int8.onnx, voices-v1.0.bin) in MODEL_DIR.
# Run: python3 sandbox/tools/make_voices.py /path/to/model_dir [comma list of key prefixes to remake only those]
import os, sys, base64, subprocess, tempfile, json
import numpy as np
from scipy.signal import lfilter
import soundfile as sf
from kokoro_onnx import Kokoro
MODEL_DIR = sys.argv[1] if len(sys.argv) > 1 else '.'
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None  # optional: comma list of key prefixes to remake, the rest is kept
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', 'src', '29-sound-data.js')

# id: (voice, speed, text, filter[, english subtitle for Japanese lines])
# voice can be a list (RAGNAVOX: three heads at once). Japanese lines (voice starts with j) show the English subtitle.
# filters: '' clean, 'tv' news van radio, 'old' 1950s newsreel, 'pa' station loudspeaker, 'radio' cockpit comms,
#          'arcade' fight announcer, 'crowd' quieter street shouts, 'mon_*' monster voices (see monster()).
LINES = {
 # ---- T054 (kept as they were) ----
 'news_open':  ('am_michael', 1.0,  "This is Channel Seven, live over Neon City.", 'tv'),
 'news_hit':   ('am_michael', 1.05, "Massive damage downtown! Stay in your shelters!", 'tv'),
 'news_ult':   ('am_michael', 1.08, "Get the chopper closer, we need that shot!", 'tv'),
 'news_ko':    ('am_michael', 1.05, "A titan is down! I repeat, a titan is down!", 'tv'),
 'cit_run':    ('af_heart',   1.15, "Run! It's coming this way!", ''),
 'cit_car':    ('am_adam',    1.1,  "My car! That was my car!", ''),
 'cit_robot':  ('af_bella',   1.1,  "Is that a giant robot?", ''),
 'ult_go':     ('am_onyx',    0.95, "Ultimate!", ''),
 'ult_finish': ('am_onyx',    0.95, "Finish it!", ''),
 'ult_chorus': ('am_fenrir',  0.85, "Chorus of Ruin!", ''),
 'old_open':   ('bm_george',  0.95, "Good evening, ladies and gentlemen. A monster walks among us tonight!", 'old'),
 'old_hit':    ('bm_george',  1.0,  "Folks, this reporter has never seen anything like it!", 'old'),
 'old_ult':    ('bm_george',  1.0,  "Heavens above, look at the size of that thing!", 'old'),
 'old_ko':     ('bm_george',  1.0,  "The titan has fallen! What a spectacle!", 'old'),
 # ---- T072: Channel 7 anchor, more lines ----
 'news_wx':    ('am_michael', 1.05, "Severe weather warning for all of Neon City. Stay off the streets!", 'tv'),
 'news_storm': ('am_michael', 1.08, "The storm is hitting downtown hard. We may lose our signal!", 'tv'),
 'news_bldg':  ('am_michael', 1.08, "Another tower just came down! The skyline is changing by the minute!", 'tv'),
 'news_evac':  ('am_michael', 1.05, "Evacuation is under way. Head for the subway shelters now!", 'tv'),
 'news_r2':    ('am_michael', 1.05, "Round two, and somehow it's getting worse out there!", 'tv'),
 'news_r3':    ('am_michael', 1.05, "Final round! The whole city is holding its breath!", 'tv'),
 'news_low':   ('am_michael', 1.08, "One of the titans is badly hurt! This could be it!", 'tv'),
 # ---- Japanese street reporter (TV) ----
 'jp_rep1': ('jf_alpha', 1.05, "こちら駅前の現場です！巨大な怪獣が暴れています！", 'tv', "Live from the station square! A giant monster is on the rampage!"),
 'jp_rep2': ('jf_alpha', 1.1,  "ビルが倒れました！みなさん、逃げてください！", 'tv', "A building just fell! Everyone, get away!"),
 'jp_rep3': ('jf_alpha', 1.1,  "ロボットが反撃しています！信じられません！", 'tv', "The robot is fighting back! I can't believe it!"),
 'jp_rep4': ('jf_alpha', 1.15, "危ない！カメラさん、下がって！", 'tv', "Look out! Camera, get back!"),
 'jp_rep5': ('jf_alpha', 1.05, "勝負がつきました！", 'tv', "It's over! We have a winner!"),
 # ---- station / evacuation loudspeaker ----
 'pa_evac':  ('jf_nezumi', 0.95, "緊急避難警報。ただちに地下へ避難してください。", 'pa', "Emergency evacuation alert. Go underground immediately."),
 'pa_round': ('jf_nezumi', 0.95, "次の戦いが始まります。窓から離れてください。", 'pa', "The next fight is about to begin. Stay away from windows."),
 'pa_storm': ('jf_nezumi', 0.95, "強風警報が発令されました。屋内に避難してください。", 'pa', "High wind warning. Take shelter indoors."),
 'pa_power': ('jf_nezumi', 0.95, "停電が発生しています。落ち着いて行動してください。", 'pa', "Power outage in the area. Please stay calm."),
 # ---- crowds (English + Japanese) ----
 'cr_e1': ('af_heart', 1.2,  "Look out!", 'crowd'),
 'cr_e2': ('am_adam',  1.15, "Get out of the way!", 'crowd'),
 'cr_e3': ('af_bella', 1.15, "It's huge!", 'crowd'),
 'cr_e4': ('am_liam',  1.2,  "Go, go, go! Move!", 'crowd'),
 'cr_e5': ('af_sarah', 1.15, "Somebody help!", 'crowd'),
 'cr_e6': ('am_puck',  1.15, "Did you see that?!", 'crowd'),
 'cr_e7': ('af_heart', 1.2,  "Not the bridge!", 'crowd'),
 'cr_e8': ('am_adam',  1.15, "Get to the subway!", 'crowd'),
 'cr_e9': ('af_sarah', 1.1,  "Is that thing looking at us?", 'crowd'),
 'cr_j1': ('jm_kumo',       1.15, "逃げろ！", 'crowd', "Run!"),
 'cr_j2': ('jf_tebukuro',   1.15, "助けて！", 'crowd', "Help me!"),
 'cr_j3': ('jf_gongitsune', 1.15, "怪獣だ！", 'crowd', "It's a kaiju!"),
 'cr_j4': ('jm_kumo',       1.1,  "すごい！", 'crowd', "Whoa, amazing!"),
 # ---- fight announcer ----
 'an_r1':   ('am_onyx', 0.9, "Round one. Fight!", 'arcade'),
 'an_r2':   ('am_onyx', 0.9, "Round two. Fight!", 'arcade'),
 'an_r3':   ('am_onyx', 0.9, "Final round. Fight!", 'arcade'),
 'an_ko':   ('am_onyx', 0.85, "K. O.!", 'arcade'),
 'an_time': ('am_onyx', 0.9, "Time!", 'arcade'),
 'an_win':  ('am_onyx', 0.9, "Winner!", 'arcade'),
 # ---- mech comms barks (cockpit radio) ----
 'va_hit':   ('am_eric', 1.05, "Direct hit. Keep the pressure on.", 'radio'),
 'va_dodge': ('am_eric', 1.1,  "Too slow!", 'radio'),
 'va_low':   ('am_eric', 1.05, "Hull breach! I'm still standing!", 'radio'),
 'va_taunt': ('am_eric', 1.0,  "Neon City is under my watch.", 'radio'),
 'va_win':   ('am_eric', 1.0,  "Threat neutralized. The city is safe.", 'radio'),
 'as_hit':   ('am_puck', 1.15, "Ha! Felt that one, didn't you?", 'radio'),
 'as_dodge': ('am_puck', 1.2,  "Missed us!", 'radio'),
 'as_win':   ('am_puck', 1.15, "Told you we'd burn bright!", 'radio'),
 'mo_hit':   ('af_kore', 0.95, "Clean strike. Again.", 'radio'),
 'mo_low':   ('af_kore', 0.95, "Stay calm, brother. Breathe with me.", 'radio'),
 'mo_taunt': ('af_kore', 0.95, "We already know your next move.", 'radio'),
 'ra_hit':   ('jm_kumo', 1.0, "斬る！", 'radio', "Cut!"),
 'ra_dodge': ('jm_kumo', 1.05, "遅い！", 'radio', "Too slow!"),
 'ra_low':   ('jm_kumo', 0.95, "まだだ！", 'radio', "Not yet!"),
 'ra_taunt': ('jm_kumo', 0.95, "参る！", 'radio', "Here I come!"),
 'ra_win':   ('jm_kumo', 0.9, "勝負あり。", 'radio', "The duel is decided."),
 # ---- mech robot voices (his words Nov 13 10:59 PM "And mechs": each mech is a talking robot, metallic filter) ----
 'vb_hit':   ('am_eric', 1.0,  "Impact confirmed.", 'bot_valor'),
 'vb_taunt': ('am_eric', 0.95, "I am the wall between you and this city.", 'bot_valor'),
 'vb_low':   ('am_eric', 0.95, "Armor failing. Systems holding.", 'bot_valor'),
 'vb_win':   ('am_eric', 0.95, "Protocol complete. Neon City stands.", 'bot_valor'),
 'sb_hit':   ('am_puck', 1.1,  "Feel the sun!", 'bot_sun'),
 'sb_taunt': ('am_puck', 1.1,  "Two minds, one machine!", 'bot_sun'),
 'mb_low':   ('af_kore', 0.95, "We bend. We do not break.", 'bot_moon'),
 'mb_win':   ('af_kore', 0.95, "The eclipse is over.", 'bot_moon'),
 'rb_hit':   ('jm_kumo', 1.0,  "一閃！", 'bot_raikou', "One flash!"),
 'rb_taunt': ('jm_kumo', 0.95, "我が刃、受けてみよ。", 'bot_raikou', "Face my blade."),
 'rb_low':   ('jm_kumo', 0.95, "まだ倒れぬ！", 'bot_raikou', "I will not fall yet!"),
 'rb_win':   ('jm_kumo', 0.9,  "見事な戦いだった。", 'bot_raikou', "A fine battle."),
 # ---- kaiju voices (his rule: monsters always have voices) ----
 'if_hit':   ('am_onyx', 0.9, "Burn!", 'mon_fire'),
 'if_taunt': ('am_onyx', 0.9, "Your city is kindling.", 'mon_fire'),
 'if_low':   ('am_onyx', 0.9, "You only make the fire angry.", 'mon_fire'),
 'if_win':   ('am_onyx', 0.85, "Ashes. All of it, ashes.", 'mon_fire'),
 'rg_hit':   (['am_fenrir', 'am_echo', 'bm_daniel'], 0.95, "Break them!", 'mon_three'),
 'rg_taunt': (['am_fenrir', 'am_echo', 'bm_daniel'], 0.9,  "Three heads. One hunger.", 'mon_three'),
 'rg_low':   (['am_fenrir', 'am_echo', 'bm_daniel'], 0.95, "We do not fall!", 'mon_three'),
 'rg_win':   (['am_fenrir', 'am_echo', 'bm_daniel'], 0.9,  "Bow to the storm.", 'mon_three'),
 'vm_hit':   (['af_nicole', 'am_fenrir'], 0.95, "Into the dark.", 'mon_void'),
 'vm_taunt': (['af_nicole', 'am_fenrir'], 0.9,  "I can hear your fear.", 'mon_void'),
 'vm_low':   (['af_nicole', 'am_fenrir'], 0.9,  "The void remembers.", 'mon_void'),
 'vm_win':   (['af_nicole', 'am_fenrir'], 0.9,  "Nothing remains.", 'mon_void'),
 'wr_hit':   ('bm_lewis', 0.85, "Roots run deep.", 'mon_wood'),
 'wr_taunt': ('bm_lewis', 0.85, "Little machines. You grow nothing.", 'mon_wood'),
 'wr_low':   ('bm_lewis', 0.85, "The old oak bends, but does not break.", 'mon_wood'),
 'wr_win':   ('bm_lewis', 0.8,  "The forest takes back the stone.", 'mon_wood'),
}
NORM = 'loudnorm=I=-16:TP=-1.5'
FILT = {'': 'highpass=f=70,' + NORM,
        'tv': 'highpass=f=250,lowpass=f=5000,acompressor=threshold=-20dB:ratio=4,' + NORM,
        'old': 'highpass=f=400,lowpass=f=3200,acompressor=threshold=-24dB:ratio=6,aecho=0.6:0.3:18:0.25,' + NORM,
        'pa': 'highpass=f=300,lowpass=f=3500,acompressor=threshold=-22dB:ratio=5,aecho=0.8:0.7:230|470|760:0.45|0.3|0.18,apad=pad_dur=0.8,' + NORM,
        'radio': 'highpass=f=420,lowpass=f=2900,acompressor=threshold=-26dB:ratio=8,acrusher=bits=10:mix=0.2,' + NORM,
        'arcade': 'bass=g=5,aecho=0.8:0.55:70|140:0.3|0.15,apad=pad_dur=0.4,' + NORM,
        'crowd': 'highpass=f=120,aecho=0.7:0.4:40:0.2,loudnorm=I=-21:TP=-3',
        'mon': 'highpass=f=35,' + NORM}
SR = 24000
rng = np.random.default_rng(72)

def slow(x, r):  # play slower: pitch and speed drop together (r < 1)
    n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x).astype(np.float32)
def smooth(x, ms):
    k = max(1, int(SR * ms / 1000)); return np.convolve(x, np.ones(k) / k, mode='same')
def lowpass(x, hz):  # one-pole
    a = np.exp(-2 * np.pi * hz / SR); return lfilter([1 - a], [1, -a], x).astype(np.float32)
def drive(x, d): return np.tanh(d * x) / np.tanh(d)
def growl(env, hz=34, cut=260, amt=.55):  # rumbling throat bed that follows the voice
    n = len(env); t = np.arange(n) / SR; b = np.cumsum(rng.standard_normal(n)).astype(np.float32); b -= smooth(b, 30); b = lowpass(b, cut)
    b /= (np.abs(b).max() + 1e-9); return b * (0.55 + 0.45 * np.sin(2 * np.pi * hz * t + rng.uniform(0, 6))) * env * amt
def mix(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n, np.float32)
    for x in xs: o[:len(x)] += x
    return o
def norm(x): return x / (np.abs(x).max() + 1e-9) * .9
def reverb(x, sec, cut):
    n = int(SR * sec); ir = rng.standard_normal(n).astype(np.float32) * np.exp(-np.arange(n) / (SR * sec / 5)); ir = lowpass(ir, cut); ir /= np.abs(ir).sum() / 6
    return np.convolve(x, ir)[:len(x) + n]
BOT = {'bot_valor': (.84, 38), 'bot_sun': (.97, 72), 'bot_moon': (.97, 95), 'bot_raikou': (.92, 55)}  # (pitch, ring-mod Hz)
def robot(kind, take):  # talking robot: pitch, ring modulation, chorus, short metal room
    r, hz = BOT[kind]; x = slow(norm(take), r); t = np.arange(len(x)) / SR
    ring = x * np.sin(2 * np.pi * hz * t); x = .55 * x + .6 * ring
    ch = np.zeros(len(x) + int(SR * .03), np.float32)
    for d, depth, rate in ((.008, .002, .6), (.016, .003, .9)):
        idx = np.arange(len(x)) - (d + depth * np.sin(2 * np.pi * rate * t)) * SR
        ch[:len(x)] += np.interp(idx, np.arange(len(x)), x, left=0, right=0) * .45
    x = mix(x, ch); x = mix(x * .8, reverb(x, .35, 3500) * .35)
    return norm(drive(x, 1.4))
def monster(kind, takes):
    v = [norm(t) for t in takes]
    if kind == 'mon_fire':     # INFERNOTH: very low, gritty, fire crackle
        x = slow(v[0], .62); env = smooth(np.abs(x), 25); x = drive(mix(x, growl(env, 30, 220, .6)), 3.2)
        cr = (rng.random(len(x)) < 0.0018).astype(np.float32) * rng.uniform(-1, 1, len(x)); cr = cr - lowpass(cr, 1500)
        x = mix(x, cr * 3 * np.clip(env * 4, .15, 1))
    elif kind == 'mon_three':  # RAGNAVOX: one voice per head, each pitched differently, slightly out of sync
        heads = []
        for i, (t, r, d) in enumerate(zip(v, (.66, .74, .82), (0, .09, .17))):
            h = slow(t, r); h = np.concatenate([np.zeros(int(SR * d), np.float32), h]); heads.append(h * (1, .8, .75)[i])
        x = mix(*heads); env = smooth(np.abs(x), 25); x = drive(mix(x, growl(env, 40, 300, .45)), 2.4)
    elif kind == 'mon_void':   # VOIDMAW: whisper on top, low voice under, reversed-echo swell (dark magic)
        w = slow(v[0], .88); lo = slow(v[1], .6); x = mix(w * .8, lo * .9); env = smooth(np.abs(x), 30)
        r = x[::-1].copy(); tail = np.zeros(len(r) + int(SR * .7), np.float32)
        for d, g in ((.11, .5), (.23, .32), (.37, .2), (.55, .12)): o = int(SR * d); tail[o:o + len(r)] += r * g
        x = mix(tail[::-1] * .7, np.concatenate([np.zeros(int(SR * .7), np.float32), x]))
        x = drive(mix(x, np.concatenate([np.zeros(int(SR * .7), np.float32), growl(env, 22, 180, .3)])), 1.8)
    elif kind == 'mon_wood':   # WORLDROOT: slowed, deep, woody reverb, creaks
        x = slow(v[0], .66); env = smooth(np.abs(x), 30); x = mix(x, growl(env, 18, 160, .35)); x = drive(x, 1.6)
        n = len(x); cr = np.zeros(n, np.float32)
        for _ in range(3):
            s = int(rng.uniform(0, max(1, n - SR // 3))); L = int(SR * rng.uniform(.12, .25)); t = np.arange(L) / SR
            cr[s:s + L] += np.sign(np.sin(2 * np.pi * rng.uniform(55, 90) * t)) * np.exp(-t * 9) * .12
        x = mix(x, lowpass(cr, 900)); x = mix(x * .75, reverb(x, 1.1, 1400) * .5)
    return norm(x)

jag = None
def say(k, text, voice, speed):
    global jag
    if voice.startswith('j'):
        try:
            if jag is None:
                from misaki import ja; jag = ja.JAG2P()
            r = jag(text); ph = r[0] if isinstance(r, tuple) else r
            s, sr = k.create(ph, voice=voice, speed=speed, is_phonemes=True)
        except ImportError:  # no misaki: espeak's Japanese (rougher)
            s, sr = k.create(text, voice=voice, speed=speed, lang='ja')
    else:
        s, sr = k.create(text, voice=voice, speed=speed, lang='en-gb' if voice.startswith('b') else 'en-us')
    assert sr == SR; return np.asarray(s, np.float32)

def pick(*names):
    for n in names:
        p = os.path.join(MODEL_DIR, n)
        if os.path.exists(p): return p
    sys.exit('model file missing in ' + MODEL_DIR + ': ' + names[0])
k = Kokoro(pick('kokoro-v1.0.int8.onnx', 'kokoro.onnx'), pick('voices-v1.0.bin', 'voices.bin'))
data, total = {}, 0
old = {}
if ONLY and os.path.exists(out):
    t = open(out, encoding='utf8').read(); old = json.loads(t[t.index('{'):t.rindex('}') + 1])
with tempfile.TemporaryDirectory() as td:
    for key, row in LINES.items():
        if ONLY and key in old and not any(key.startswith(p) for p in ONLY):
            data[key] = old[key]; total += len(base64.b64decode(old[key]['a'])); continue
        voice, speed, text, f = row[:4]; en = row[4] if len(row) > 4 else None
        voices = voice if isinstance(voice, list) else [voice]
        takes = [say(k, text, v, speed) for v in voices]
        if f.startswith('mon_'): samples, af = monster(f, takes), FILT['mon']
        elif f.startswith('bot_'): samples, af = robot(f, takes[0]), FILT['mon']
        else: samples, af = takes[0], FILT[f]
        w = os.path.join(td, key + '.wav'); m = os.path.join(td, key + '.mp3'); sf.write(w, samples, SR)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-af', af, '-ac', '1', '-ar', '22050', '-b:a', '32k', m], check=True)
        b = open(m, 'rb').read(); total += len(b)
        d = {'t': en or text, 'a': base64.b64encode(b).decode()}
        if en: d['ja'] = text
        data[key] = d
js = ("/* SANDBOX 29 (T054) + T072 voice cast, made offline by sandbox/tools/make_voices.py with Kokoro TTS\n"
      "   (Kokoro-82M weights + voices: Apache 2.0; kokoro-onnx runner: MIT; Japanese phonemes: misaki, Apache 2.0).\n"
      "   Mono 32 kbps mp3, base64. 't' = caption (English), 'ja' = the Japanese words spoken. */\n"
      "const GFS_VOX=" + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ";\n")
open(out, 'w', encoding='utf8').write(js)
print('ok', len(data), 'lines,', total // 1024, 'KB mp3,', len(js.encode('utf8')) // 1024, 'KB js')
